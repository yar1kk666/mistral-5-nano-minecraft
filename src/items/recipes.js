// Рецепты крафта
// Форма: 2x2 (инвентарь) или 3x3 (верстак)
// Без формы: просто набор предметов

export const RECIPES = [
    // === Дерево ===
    {
        id: 'oak_planks',
        output: { id: 'oak_planks', count: 4 },
        pattern: [['oak_log']],
        shaped: false,
    },
    {
        id: 'stick',
        output: { id: 'stick', count: 4 },
        pattern: [
            ['oak_planks'],
            ['oak_planks'],
        ],
        shaped: true,
    },
    {
        id: 'crafting_table',
        output: { id: 'crafting_table', count: 1 },
        pattern: [
            ['oak_planks', 'oak_planks'],
            ['oak_planks', 'oak_planks'],
        ],
        shaped: true,
    },
    {
        id: 'chest',
        output: { id: 'chest', count: 1 },
        pattern: [
            ['oak_planks', 'oak_planks', 'oak_planks'],
            ['oak_planks', null, 'oak_planks'],
            ['oak_planks', 'oak_planks', 'oak_planks'],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'furnace',
        output: { id: 'furnace', count: 1 },
        pattern: [
            ['cobblestone', 'cobblestone', 'cobblestone'],
            ['cobblestone', null, 'cobblestone'],
            ['cobblestone', 'cobblestone', 'cobblestone'],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'torch',
        output: { id: 'torch', count: 4 },
        pattern: [
            ['coal',],
            ['stick'],
        ],
        shaped: true,
    },
    {
        id: 'torch_charcoal',
        output: { id: 'torch', count: 4 },
        pattern: [
            ['charcoal'],
            ['stick'],
        ],
        shaped: true,
    },

    // === Каменные инструменты ===
    {
        id: 'stone_pickaxe',
        output: { id: 'stone_pickaxe', count: 1 },
        pattern: [
            ['cobblestone', 'cobblestone', 'cobblestone'],
            [null, 'stick', null],
            [null, 'stick', null],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'stone_axe',
        output: { id: 'stone_axe', count: 1 },
        pattern: [
            ['cobblestone', 'cobblestone', null],
            ['cobblestone', 'stick', null],
            [null, 'stick', null],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'stone_shovel',
        output: { id: 'stone_shovel', count: 1 },
        pattern: [
            ['cobblestone'],
            ['stick'],
            ['stick'],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'stone_sword',
        output: { id: 'stone_sword', count: 1 },
        pattern: [
            ['cobblestone'],
            ['cobblestone'],
            ['stick'],
        ],
        shaped: true,
        station: 'crafting_table',
    },

    // === Деревянные инструменты ===
    {
        id: 'wooden_pickaxe',
        output: { id: 'wooden_pickaxe', count: 1 },
        pattern: [
            ['oak_planks', 'oak_planks', 'oak_planks'],
            [null, 'stick', null],
            [null, 'stick', null],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'wooden_axe',
        output: { id: 'wooden_axe', count: 1 },
        pattern: [
            ['oak_planks', 'oak_planks', null],
            ['oak_planks', 'stick', null],
            [null, 'stick', null],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'wooden_shovel',
        output: { id: 'wooden_shovel', count: 1 },
        pattern: [
            ['oak_planks'],
            ['stick'],
            ['stick'],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'wooden_sword',
        output: { id: 'wooden_sword', count: 1 },
        pattern: [
            ['oak_planks'],
            ['oak_planks'],
            ['stick'],
        ],
        shaped: true,
        station: 'crafting_table',
    },

    // === Железные инструменты ===
    {
        id: 'iron_pickaxe',
        output: { id: 'iron_pickaxe', count: 1 },
        pattern: [
            ['iron_ingot', 'iron_ingot', 'iron_ingot'],
            [null, 'stick', null],
            [null, 'stick', null],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'iron_axe',
        output: { id: 'iron_axe', count: 1 },
        pattern: [
            ['iron_ingot', 'iron_ingot', null],
            ['iron_ingot', 'stick', null],
            [null, 'stick', null],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'iron_shovel',
        output: { id: 'iron_shovel', count: 1 },
        pattern: [
            ['iron_ingot'],
            ['stick'],
            ['stick'],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'iron_sword',
        output: { id: 'iron_sword', count: 1 },
        pattern: [
            ['iron_ingot'],
            ['iron_ingot'],
            ['stick'],
        ],
        shaped: true,
        station: 'crafting_table',
    },

    // === Алмазы ===
    {
        id: 'diamond_pickaxe',
        output: { id: 'diamond_pickaxe', count: 1 },
        pattern: [
            ['diamond', 'diamond', 'diamond'],
            [null, 'stick', null],
            [null, 'stick', null],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'diamond_axe',
        output: { id: 'diamond_axe', count: 1 },
        pattern: [
            ['diamond', 'diamond', null],
            ['diamond', 'stick', null],
            [null, 'stick', null],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'diamond_sword',
        output: { id: 'diamond_sword', count: 1 },
        pattern: [
            ['diamond'],
            ['diamond'],
            ['stick'],
        ],
        shaped: true,
        station: 'crafting_table',
    },

    // === Броня ===
    {
        id: 'leather_helmet',
        output: { id: 'leather_helmet', count: 1 },
        pattern: [
            ['leather', 'leather', 'leather'],
            ['leather', null, 'leather'],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'leather_chestplate',
        output: { id: 'leather_chestplate', count: 1 },
        pattern: [
            ['leather', null, 'leather'],
            ['leather', 'leather', 'leather'],
            ['leather', 'leather', 'leather'],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'leather_leggings',
        output: { id: 'leather_leggings', count: 1 },
        pattern: [
            ['leather', 'leather', 'leather'],
            ['leather', null, 'leather'],
            ['leather', null, 'leather'],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'leather_boots',
        output: { id: 'leather_boots', count: 1 },
        pattern: [
            ['leather', null, 'leather'],
            ['leather', null, 'leather'],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'iron_helmet',
        output: { id: 'iron_helmet', count: 1 },
        pattern: [
            ['iron_ingot', 'iron_ingot', 'iron_ingot'],
            ['iron_ingot', null, 'iron_ingot'],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'iron_chestplate',
        output: { id: 'iron_chestplate', count: 1 },
        pattern: [
            ['iron_ingot', null, 'iron_ingot'],
            ['iron_ingot', 'iron_ingot', 'iron_ingot'],
            ['iron_ingot', 'iron_ingot', 'iron_ingot'],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'diamond_helmet',
        output: { id: 'diamond_helmet', count: 1 },
        pattern: [
            ['diamond', 'diamond', 'diamond'],
            ['diamond', null, 'diamond'],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'diamond_chestplate',
        output: { id: 'diamond_chestplate', count: 1 },
        pattern: [
            ['diamond', null, 'diamond'],
            ['diamond', 'diamond', 'diamond'],
            ['diamond', 'diamond', 'diamond'],
        ],
        shaped: true,
        station: 'crafting_table',
    },

    // === Блоки ===
    {
        id: 'stone_bricks',
        output: { id: 'stone_bricks', count: 4 },
        pattern: [
            ['cobblestone', 'cobblestone'],
            ['cobblestone', 'cobblestone'],
        ],
        shaped: true,
    },
    {
        id: 'glass',
        output: { id: 'glass', count: 1 },
        pattern: [['sand']],
        shaped: false,
        station: 'furnace', // плавка
    },
    {
        id: 'iron_block',
        output: { id: 'iron_block', count: 1 },
        pattern: [
            ['iron_ingot', 'iron_ingot', 'iron_ingot'],
            ['iron_ingot', 'iron_ingot', 'iron_ingot'],
            ['iron_ingot', 'iron_ingot', 'iron_ingot'],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'gold_block',
        output: { id: 'gold_block', count: 1 },
        pattern: [
            ['gold_ingot', 'gold_ingot', 'gold_ingot'],
            ['gold_ingot', 'gold_ingot', 'gold_ingot'],
            ['gold_ingot', 'gold_ingot', 'gold_ingot'],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'diamond_block',
        output: { id: 'diamond_block', count: 1 },
        pattern: [
            ['diamond', 'diamond', 'diamond'],
            ['diamond', 'diamond', 'diamond'],
            ['diamond', 'diamond', 'diamond'],
        ],
        shaped: true,
        station: 'crafting_table',
    },
    {
        id: 'coal_block',
        output: { id: 'coal_block', count: 1 },
        pattern: [
            ['coal', 'coal', 'coal'],
            ['coal', 'coal', 'coal'],
            ['coal', 'coal', 'coal'],
        ],
        shaped: true,
        station: 'crafting_table',
    },

    // === Обратные рецепты (разбор блоков) ===
    {
        id: 'iron_ingot_from_block',
        output: { id: 'iron_ingot', count: 9 },
        pattern: [['iron_block']],
        shaped: false,
    },
    {
        id: 'gold_ingot_from_block',
        output: { id: 'gold_ingot', count: 9 },
        pattern: [['gold_block']],
        shaped: false,
    },
    {
        id: 'diamond_from_block',
        output: { id: 'diamond', count: 9 },
        pattern: [['diamond_block']],
        shaped: false,
    },
    {
        id: 'coal_from_block',
        output: { id: 'coal', count: 9 },
        pattern: [['coal_block']],
        shaped: false,
    },

    // === Плавка (печь) ===
    {
        id: 'iron_ingot_smelt',
        output: { id: 'iron_ingot', count: 1 },
        pattern: [['raw_iron']],
        shaped: false,
        station: 'furnace',
    },
    {
        id: 'gold_ingot_smelt',
        output: { id: 'gold_ingot', count: 1 },
        pattern: [['raw_gold']],
        shaped: false,
        station: 'furnace',
    },
    {
        id: 'charcoal_smelt',
        output: { id: 'charcoal', count: 1 },
        pattern: [['oak_log']],
        shaped: false,
        station: 'furnace',
    },
    {
        id: 'cooked_porkchop',
        output: { id: 'cooked_porkchop', count: 1 },
        pattern: [['raw_porkchop']],
        shaped: false,
        station: 'furnace',
    },
    {
        id: 'bread_bake',
        output: { id: 'bread', count: 1 },
        pattern: [['wheat', 'wheat', 'wheat']],
        shaped: false,
        station: 'furnace',
    },
];

// Поиск рецепта по сетке крафта
export function findRecipe(grid, station = null) {
    // grid: массив строк (2 или 3), каждая строка — массив itemId или null
    // Преобразуем в канонический вид для сравнения
    const normalized = normalizeGrid(grid);
    
    for (const recipe of RECIPES) {
        // Проверка станции
        if (recipe.station && recipe.station !== station) continue;
        if (!recipe.station && station) {
            // Рецепт без станции можно крафтить на верстаке
        }
        
        if (recipe.shaped) {
            if (matchesPattern(normalized, recipe.pattern)) {
                return recipe;
            }
        } else {
            // Shapeless: просто набор предметов
            if (matchesShapeless(normalized, recipe.pattern)) {
                return recipe;
            }
        }
    }
    
    return null;
}

function normalizeGrid(grid) {
    // Обрезаем пустые строки/столбцы по краям
    const rows = grid.length;
    const cols = grid[0]?.length || 0;
    
    let minRow = rows, maxRow = -1;
    let minCol = cols, maxCol = -1;
    
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (grid[r][c] !== null && grid[r][c] !== undefined) {
                minRow = Math.min(minRow, r);
                maxRow = Math.max(maxRow, r);
                minCol = Math.min(minCol, c);
                maxCol = Math.max(maxCol, c);
            }
        }
    }
    
    if (maxRow === -1) return []; // пустая сетка
    
    const result = [];
    for (let r = minRow; r <= maxRow; r++) {
        const row = [];
        for (let c = minCol; c <= maxCol; c++) {
            row.push(grid[r][c] || null);
        }
        result.push(row);
    }
    return result;
}

function matchesPattern(grid, pattern) {
    if (grid.length !== pattern.length) return false;
    for (let r = 0; r < pattern.length; r++) {
        if (grid[r].length !== pattern[r].length) return false;
        for (let c = 0; c < pattern[r].length; c++) {
            const expected = pattern[r][c];
            const actual = grid[r][c];
            if (expected !== actual) return false;
        }
    }
    return true;
}

function matchesShapeless(grid, pattern) {
    // Собираем все непустые элементы
    const gridItems = [];
    for (const row of grid) {
        for (const item of row) {
            if (item !== null) gridItems.push(item);
        }
    }
    
    // Собираем элементы рецепта
    const recipeItems = [];
    for (const row of pattern) {
        for (const item of row) {
            if (item !== null) recipeItems.push(item);
        }
    }
    
    if (gridItems.length !== recipeItems.length) return false;
    
    // Сортируем и сравниваем
    gridItems.sort();
    recipeItems.sort();
    for (let i = 0; i < gridItems.length; i++) {
        if (gridItems[i] !== recipeItems[i]) return false;
    }
    return true;
}

// Получение всех рецептов
export function getAllRecipes() {
    return RECIPES;
}

// Поиск рецептов по результату
export function getRecipesByOutput(itemId) {
    return RECIPES.filter(r => r.output.id === itemId);
}

// Проверка, можно ли крафтить.recipe с данным инвентарём
export function canCraft(recipe, inventory) {
    const requiredItems = {};
    for (const row of recipe.pattern) {
        for (const item of row) {
            if (item !== null) {
                requiredItems[item] = (requiredItems[item] || 0) + 1;
            }
        }
    }
    
    for (const [itemId, count] of Object.entries(requiredItems)) {
        if (!inventory.hasItem(itemId, count)) return false;
    }
    return true;
}

// Выполнение крафта
export function craft(recipe, inventory) {
    if (!canCraft(recipe, inventory)) return false;
    
    // Удаляем ингредиенты
    const requiredItems = {};
    for (const row of recipe.pattern) {
        for (const item of row) {
            if (item !== null) {
                requiredItems[item] = (requiredItems[item] || 0) + 1;
            }
        }
    }
    
    for (const [itemId, count] of Object.entries(requiredItems)) {
        inventory.removeItem(itemId, count);
    }
    
    // Добавляем результат
    const remainder = inventory.addItem(recipe.output.id, recipe.output.count);
    
    // Если не поместилось — возвращаем ингредиенты (защита от дублей)
    if (remainder > 0) {
        inventory.addItem(recipe.output.id, recipe.output.count - remainder);
        // Возвращаем ингредиенты обратно
        for (const [itemId, count] of Object.entries(requiredItems)) {
            inventory.addItem(itemId, count);
        }
        return false;
    }
    
    return true;
}
