// Тесты инвентаря и крафта
// Запуск: node tests/inventory.test.js

import { Inventory, InventorySlot } from '../src/items/inventory.js';
import { findRecipe, canCraft, craft, getAllRecipes } from '../src/items/recipes.js';
import { getItem, getMaxStack } from '../src/items/items.js';

function assert(condition, message) {
    if (!condition) {
        console.error(`FAIL: ${message}`);
        process.exit(1);
    }
    console.log(`PASS: ${message}`);
}

// Тест 1: Создание инвентаря
const inv = new Inventory();
assert(inv.slots.length === 36, 'Инвентарь имеет 36 слотов');
assert(inv.slots.every(s => s.isEmpty()), 'Все слоты пустые');

// Тест 2: Добавление предметов
inv.addItem('oak_log', 10);
assert(inv.countItem('oak_log') === 10, 'Добавлено 10 брёвен');
assert(inv.hasItem('oak_log', 10), 'Есть 10 брёвен');

// Тест 3: Стакing до maxStack
inv.addItem('oak_log', 100);
assert(inv.countItem('oak_log') === 110, 'Суммировано 110 брёвен');
// Должно быть 2 стека: 64 + 46
let logSlots = inv.slots.filter(s => !s.isEmpty() && s.itemId === 'oak_log');
assert(logSlots.length === 2, 'Брёвна разбиты на 2 стека');

// Тест 4: Удаление предметов
inv.removeItem('oak_log', 50);
assert(inv.countItem('oak_log') === 60, 'Осталось 60 брёвен');

// Тест 5: Перемещение слотов
inv.clear();
inv.addItem('stone', 32);
inv.addItem('dirt', 16);
inv.moveItem(0, 5);
assert(inv.slots[5].itemId === 'stone' && inv.slots[5].count === 32, 'Перемещение работает');
assert(inv.slots[0].isEmpty(), 'Исходный слот пуст');

// Тест 6: Разделение стека
inv.clear();
inv.addItem('cobblestone', 32);
inv.splitStack(0, 1);
assert(inv.slots[0].count === 16, 'Первый стек: 16');
assert(inv.slots[1].count === 16, 'Второй стек: 16');

// Тест 7: Броня
inv.clear();
inv.addItem('iron_helmet', 1);
const helmetRemoved = inv.removeItem('iron_helmet', 1);
assert(helmetRemoved, 'Шлем удалён из инвентаря');
inv.armor.head.set('iron_helmet', 1);
assert(inv.getTotalDefense() === 2, 'Защита от железного шлема: 2');

// Тест 8: Крафт — палки из досок
const inv2 = new Inventory();
inv2.addItem('oak_planks', 2);
const stickRecipe = findRecipe([['oak_planks'], ['oak_planks']], null);
assert(stickRecipe !== null, 'Рецепт палок найден');
assert(stickRecipe.output.id === 'stick', 'Результат: палки');
assert(canCraft(stickRecipe, inv2), 'Можно крафтить палки');
const craftResult = craft(stickRecipe, inv2);
assert(craftResult, 'Крафт выполнен');
assert(inv2.countItem('stick') === 4, 'Получено 4 палки');
assert(inv2.countItem('oak_planks') === 0, 'Доски израсходованы');

// Тест 9: Крафт — верстак
const inv3 = new Inventory();
inv3.addItem('oak_planks', 4);
const tableRecipe = findRecipe([
    ['oak_planks', 'oak_planks'],
    ['oak_planks', 'oak_planks'],
], null);
assert(tableRecipe !== null, 'Рецепт верстака найден');
assert(craft(tableRecipe, inv3), 'Верстак скрафчен');
assert(inv3.countItem('crafting_table') === 1, 'Есть верстак');

// Тест 10: Крафт — каменная кирка (требует верстак)
const inv4 = new Inventory();
inv4.addItem('cobblestone', 3);
inv4.addItem('stick', 2);
const pickaxeRecipe = findRecipe([
    ['cobblestone', 'cobblestone', 'cobblestone'],
    [null, 'stick', null],
    [null, 'stick', null],
], 'crafting_table');
assert(pickaxeRecipe !== null, 'Рецепт каменной кирки найден');
assert(canCraft(pickaxeRecipe, inv4), 'Можно крафтить кирку');
craft(pickaxeRecipe, inv4);
assert(inv4.countItem('stone_pickaxe') === 1, 'Кирка скрафчена');

// Тест 11: Shapeless рецепт
const inv5 = new Inventory();
inv5.addItem('oak_log', 1);
const planksRecipe = findRecipe([['oak_log']], null);
assert(planksRecipe !== null, 'Shapeless рецепт досок найден');
craft(planksRecipe, inv5);
assert(inv5.countItem('oak_planks') === 4, 'Получено 4 доски');

// Тест 12: Нет дублей при переполнении инвентаря
const inv6 = new Inventory();
// Заполняем инвентарь, оставляя место для 1 стека
for (let i = 0; i < 35; i++) {
    inv6.slots[i].set('stone', 64);
}
inv6.slots[35].set('oak_log', 1);
const fullRecipe = findRecipe([['oak_log']], null);
assert(fullRecipe !== null, 'Рецепт досок найден');
// Пытаемся скрафтить — результат не поместится (инвентарь почти полон)
const before = inv6.countItem('oak_planks');
craft(fullRecipe, inv6);
const after = inv6.countItem('oak_planks');
// Результат должен либо поместиться, либо ингредиенты вернуться
// Проверяем, что общее количество не удвоилось
assert(after <= before + 4, 'Нет дублей при переполнении');

// Тест 13: Сериализация/десериализация
inv.clear();
inv.addItem('diamond', 5);
inv.addItem('iron_sword', 1);
inv.armor.chest.set('iron_chestplate', 1);
const serialized = inv.serialize();
const invRestored = Inventory.deserialize(serialized);
assert(invRestored.countItem('diamond') === 5, 'Алмазы восстановлены');
assert(invRestored.armor.chest.itemId === 'iron_chestplate', 'Броня восстановлена');

// Тест 14: Все рецепты корректны
const recipes = getAllRecipes();
assert(recipes.length >= 30, `Есть ${recipes.length} рецептов (минимум 30)`);
for (const recipe of recipes) {
    assert(recipe.id !== undefined, `Рецепт ${recipe.id} имеет id`);
    assert(recipe.output !== undefined, `Рецепт ${recipe.id} имеет output`);
    assert(recipe.pattern !== undefined, `Рецепт ${recipe.id} имеет pattern`);
    assert(getItem(recipe.output.id) !== null, `Результат ${recipe.output.id} существует`);
}

console.log('\nВсе тесты инвентаря и крафта пройдены!');
