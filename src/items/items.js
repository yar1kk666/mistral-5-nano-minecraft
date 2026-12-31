// Данные предметов

export const ITEMS = {
    // Блоки (используют ID блока как ID предмета)
    stone: { id: 'stone', name: 'Камень', nameEn: 'Stone', type: 'block', blockId: 1, maxStack: 64 },
    cobblestone: { id: 'cobblestone', name: 'Булыжник', nameEn: 'Cobblestone', type: 'block', blockId: 4, maxStack: 64 },
    dirt: { id: 'dirt', name: 'Земля', nameEn: 'Dirt', type: 'block', blockId: 3, maxStack: 64 },
    oak_planks: { id: 'oak_planks', name: 'Дубовые доски', nameEn: 'Oak Planks', type: 'block', blockId: 5, maxStack: 64 },
    oak_log: { id: 'oak_log', name: 'Дубовое бревно', nameEn: 'Oak Log', type: 'block', blockId: 17, maxStack: 64 },
    sand: { id: 'sand', name: 'Песок', nameEn: 'Sand', type: 'block', blockId: 12, maxStack: 64 },
    glass: { id: 'glass', name: 'Стекло', nameEn: 'Glass', type: 'block', blockId: 20, maxStack: 64 },
    stone_bricks: { id: 'stone_bricks', name: 'Каменные кирпичи', nameEn: 'Stone Bricks', type: 'block', blockId: 98, maxStack: 64 },
    crafting_table: { id: 'crafting_table', name: 'Верстак', nameEn: 'Crafting Table', type: 'block', blockId: 58, maxStack: 64 },
    furnace: { id: 'furnace', name: 'Печь', nameEn: 'Furnace', type: 'block', blockId: 61, maxStack: 64 },
    chest: { id: 'chest', name: 'Сундук', nameEn: 'Chest', type: 'block', blockId: 54, maxStack: 64 },
    torch: { id: 'torch', name: 'Факел', nameEn: 'Torch', type: 'block', blockId: 50, maxStack: 64 },
    coal_block: { id: 'coal_block', name: 'Блок угля', nameEn: 'Coal Block', type: 'block', blockId: 173, maxStack: 64 },
    iron_block: { id: 'iron_block', name: 'Железный блок', nameEn: 'Iron Block', type: 'block', blockId: 42, maxStack: 64 },
    gold_block: { id: 'gold_block', name: 'Золотой блок', nameEn: 'Gold Block', type: 'block', blockId: 41, maxStack: 64 },
    diamond_block: { id: 'diamond_block', name: 'Алмазный блок', nameEn: 'Diamond Block', type: 'block', blockId: 57, maxStack: 64 },
    charcoal: { id: 'charcoal', name: 'Древесный уголь', nameEn: 'Charcoal', type: 'resource', maxStack: 64 },

    // Ресурсы
    coal: { id: 'coal', name: 'Уголь', nameEn: 'Coal', type: 'resource', maxStack: 64 },
    raw_iron: { id: 'raw_iron', name: 'Железная руда', nameEn: 'Raw Iron', type: 'resource', maxStack: 64 },
    iron_ingot: { id: 'iron_ingot', name: 'Железный слиток', nameEn: 'Iron Ingot', type: 'resource', maxStack: 64 },
    raw_gold: { id: 'raw_gold', name: 'Золотая руда', nameEn: 'Raw Gold', type: 'resource', maxStack: 64 },
    gold_ingot: { id: 'gold_ingot', name: 'Золотой слиток', nameEn: 'Gold Ingot', type: 'resource', maxStack: 64 },
    diamond: { id: 'diamond', name: 'Алмаз', nameEn: 'Diamond', type: 'resource', maxStack: 64 },
    redstone: { id: 'redstone', name: 'Редстоун', nameEn: 'Redstone', type: 'resource', maxStack: 64 },
    lapis: { id: 'lapis', name: 'Лазурит', nameEn: 'Lapis Lazuli', type: 'resource', maxStack: 64 },
    stick: { id: 'stick', name: 'Палка', nameEn: 'Stick', type: 'resource', maxStack: 64 },
    string: { id: 'string', name: 'Нить', nameEn: 'String', type: 'resource', maxStack: 64 },
    leather: { id: 'leather', name: 'Кожа', nameEn: 'Leather', type: 'resource', maxStack: 64 },

    // Еда
    apple: { id: 'apple', name: 'Яблоко', nameEn: 'Apple', type: 'food', food: 4, saturation: 2.4, maxStack: 64 },
    bread: { id: 'bread', name: 'Хлеб', nameEn: 'Bread', type: 'food', food: 5, saturation: 6.0, maxStack: 64 },
    cooked_porkchop: { id: 'cooked_porkchop', name: 'Прожаренная свинина', nameEn: 'Cooked Porkchop', type: 'food', food: 8, saturation: 12.8, maxStack: 64 },
    raw_porkchop: { id: 'raw_porkchop', name: 'Сырая свинина', nameEn: 'Raw Porkchop', type: 'food', food: 3, saturation: 1.8, maxStack: 64 },
    wheat: { id: 'wheat', name: 'Пшеница', nameEn: 'Wheat', type: 'resource', maxStack: 64 },
    wheat_seeds: { id: 'wheat_seeds', name: 'Семена пшеницы', nameEn: 'Wheat Seeds', type: 'material', maxStack: 64 },

    // Инструменты — дерево
    wooden_pickaxe: { id: 'wooden_pickaxe', name: 'Деревянная кирка', nameEn: 'Wooden Pickaxe', type: 'tool', tool: 'pickaxe', tier: 1, durability: 60, damage: 2, maxStack: 1 },
    wooden_axe: { id: 'wooden_axe', name: 'Деревянный топор', nameEn: 'Wooden Axe', type: 'tool', tool: 'axe', tier: 1, durability: 60, damage: 3, maxStack: 1 },
    wooden_shovel: { id: 'wooden_shovel', name: 'Деревянная лопата', nameEn: 'Wooden Shovel', type: 'tool', tool: 'shovel', tier: 1, durability: 60, damage: 1.5, maxStack: 1 },
    wooden_sword: { id: 'wooden_sword', name: 'Деревянный меч', nameEn: 'Wooden Sword', type: 'weapon', tool: 'sword', tier: 1, durability: 60, damage: 4, maxStack: 1 },

    // Инструменты — камень
    stone_pickaxe: { id: 'stone_pickaxe', name: 'Каменная кирка', nameEn: 'Stone Pickaxe', type: 'tool', tool: 'pickaxe', tier: 2, durability: 132, damage: 3, maxStack: 1 },
    stone_axe: { id: 'stone_axe', name: 'Каменный топор', nameEn: 'Stone Axe', type: 'tool', tool: 'axe', tier: 2, durability: 132, damage: 5, maxStack: 1 },
    stone_shovel: { id: 'stone_shovel', name: 'Каменная лопата', nameEn: 'Stone Shovel', type: 'tool', tool: 'shovel', tier: 2, durability: 132, damage: 2.5, maxStack: 1 },
    stone_sword: { id: 'stone_sword', name: 'Каменный меч', nameEn: 'Stone Sword', type: 'weapon', tool: 'sword', tier: 2, durability: 132, damage: 5, maxStack: 1 },

    // Инструменты — железо
    iron_pickaxe: { id: 'iron_pickaxe', name: 'Железная кирка', nameEn: 'Iron Pickaxe', type: 'tool', tool: 'pickaxe', tier: 3, durability: 251, damage: 4, maxStack: 1 },
    iron_axe: { id: 'iron_axe', name: 'Железный топор', nameEn: 'Iron Axe', type: 'tool', tool: 'axe', tier: 3, durability: 251, damage: 7, maxStack: 1 },
    iron_shovel: { id: 'iron_shovel', name: 'Железная лопата', nameEn: 'Iron Shovel', type: 'tool', tool: 'shovel', tier: 3, durability: 251, damage: 3.5, maxStack: 1 },
    iron_sword: { id: 'iron_sword', name: 'Железный меч', nameEn: 'Iron Sword', type: 'weapon', tool: 'sword', tier: 3, durability: 251, damage: 6, maxStack: 1 },

    // Инструменты — золото
    golden_pickaxe: { id: 'golden_pickaxe', name: 'Золотая кирка', nameEn: 'Golden Pickaxe', type: 'tool', tool: 'pickaxe', tier: 4, durability: 33, damage: 2, maxStack: 1 },
    golden_sword: { id: 'golden_sword', name: 'Золотой меч', nameEn: 'Golden Sword', type: 'weapon', tool: 'sword', tier: 4, durability: 33, damage: 4, maxStack: 1 },

    // Инструменты — алмаз
    diamond_pickaxe: { id: 'diamond_pickaxe', name: 'Алмазная кирка', nameEn: 'Diamond Pickaxe', type: 'tool', tool: 'pickaxe', tier: 5, durability: 1562, damage: 5, maxStack: 1 },
    diamond_axe: { id: 'diamond_axe', name: 'Алмазный топор', nameEn: 'Diamond Axe', type: 'tool', tool: 'axe', tier: 5, durability: 1562, damage: 9, maxStack: 1 },
    diamond_shovel: { id: 'diamond_shovel', name: 'Алмазная лопата', nameEn: 'Diamond Shovel', type: 'tool', tool: 'shovel', tier: 5, durability: 1562, damage: 4.5, maxStack: 1 },
    diamond_sword: { id: 'diamond_sword', name: 'Алмазный меч', nameEn: 'Diamond Sword', type: 'weapon', tool: 'sword', tier: 5, durability: 1562, damage: 7, maxStack: 1 },

    // Броня — кожа
    leather_helmet: { id: 'leather_helmet', name: 'Кожаный шлем', nameEn: 'Leather Helmet', type: 'armor', armorSlot: 'head', defense: 1, maxStack: 1 },
    leather_chestplate: { id: 'leather_chestplate', name: 'Кожанки', nameEn: 'Leather Tunic', type: 'armor', armorSlot: 'chest', defense: 3, maxStack: 1 },
    leather_leggings: { id: 'leather_leggings', name: 'Кожаные поножи', nameEn: 'Leather Pants', type: 'armor', armorSlot: 'legs', defense: 2, maxStack: 1 },
    leather_boots: { id: 'leather_boots', name: 'Кожаные ботинки', nameEn: 'Leather Boots', type: 'armor', armorSlot: 'feet', defense: 1, maxStack: 1 },

    // Броня — железо
    iron_helmet: { id: 'iron_helmet', name: 'Железный шлем', nameEn: 'Iron Helmet', type: 'armor', armorSlot: 'head', defense: 2, maxStack: 1 },
    iron_chestplate: { id: 'iron_chestplate', name: 'Железный нагрудник', nameEn: 'Iron Chestplate', type: 'armor', armorSlot: 'chest', defense: 6, maxStack: 1 },
    iron_leggings: { id: 'iron_leggings', name: 'Железные поножи', nameEn: 'Iron Leggings', type: 'armor', armorSlot: 'legs', defense: 5, maxStack: 1 },
    iron_boots: { id: 'iron_boots', name: 'Железные ботинки', nameEn: 'Iron Boots', type: 'armor', armorSlot: 'feet', defense: 2, maxStack: 1 },

    // Броня — алмаз
    diamond_helmet: { id: 'diamond_helmet', name: 'Алмазный шлем', nameEn: 'Diamond Helmet', type: 'armor', armorSlot: 'head', defense: 3, maxStack: 1 },
    diamond_chestplate: { id: 'diamond_chestplate', name: 'Алмазный нагрудник', nameEn: 'Diamond Chestplate', type: 'armor', armorSlot: 'chest', defense: 8, maxStack: 1 },
    diamond_leggings: { id: 'diamond_leggings', name: 'Алмазные поножи', nameEn: 'Diamond Leggings', type: 'armor', armorSlot: 'legs', defense: 6, maxStack: 1 },
    diamond_boots: { id: 'diamond_boots', name: 'Алмазные ботинки', nameEn: 'Diamond Boots', type: 'armor', armorSlot: 'feet', defense: 3, maxStack: 1 },
};

// Получение предмета по ID
export function getItem(itemId) {
    return ITEMS[itemId] || null;
}

// Получение названия предмета
export function getItemName(itemId, lang = 'ru') {
    const item = ITEMS[itemId];
    if (!item) return itemId;
    return lang === 'en' ? item.nameEn : item.name;
}

// Максимальный размер стека
export function getMaxStack(itemId) {
    const item = ITEMS[itemId];
    return item?.maxStack || 64;
}

// Является ли предмет блоком
export function isBlockItem(itemId) {
    const item = ITEMS[itemId];
    return item?.type === 'block';
}

// Получение ID блока из предмета
export function getBlockIdFromItem(itemId) {
    const item = ITEMS[itemId];
    return item?.blockId || null;
}
