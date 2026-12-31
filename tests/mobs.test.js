// Тесты системы мобов
// Запуск: node tests/mobs.test.js

import { MOB_TYPES, getMobType, getAllMobTypes, getMobsByCategory, selectMobForSpawn } from '../src/entities/mobs.js';
import { Mob, MobManager } from '../src/entities/mob.js';
import { World } from '../src/world/world.js';
import { Player } from '../src/entities/player.js';

function assert(condition, message) {
    if (!condition) {
        console.error(`FAIL: ${message}`);
        process.exit(1);
    }
    console.log(`PASS: ${message}`);
}

// Тест 1: Типы мобов
const allMobs = getAllMobTypes();
assert(allMobs.length >= 20, `Есть ${allMobs.length} типов мобов (минимум 20)`);

const passive = getMobsByCategory('passive');
assert(passive.length >= 10, `Есть ${passive.length} мирных мобов (минимум 10)`);

const hostile = getMobsByCategory('hostile');
assert(hostile.length >= 12, `Есть ${hostile.length} враждебных мобов (минимум 12)`);

const neutral = getMobsByCategory('neutral');
assert(neutral.length >= 2, `Есть ${neutral.length} нейтральных мобов`);

// Тест 2: Получение типа моба
const mossback = getMobType('mossback');
assert(mossback !== null, 'Моссбэк существует');
assert(mossback.category === 'passive', 'Моссбэк мирный');
assert(mossback.health === 10, 'Здоровье моссбэка: 10');

// Тест 3: Создание моба
const mob = new Mob('thornstalker', 0, 64, 0);
assert(mob.typeId === 'thornstalker', 'Тип моба правильный');
assert(mob.health === 16, 'Здоровье враждебного моба: 16');
assert(mob.state === 'idle', 'Начальное состояние: idle');

// Тест 4: Получение урона
const player = { position: [5, 64, 0], takeDamage: function(d) { this.lastDamage = d; } };
mob.takeDamage(5, player);
assert(mob.health === 11, 'Урон применён: 16-5=11');
assert(mob.hurtTime > 0, 'Таймер получения урона активен');
assert(mob.target === player, 'Враждебный моб目标 игрока');
assert(mob.state === 'chase', 'Перешёл в состояние преследования');

// Тест 5: Смерть моба
mob.takeDamage(100);
assert(mob.health <= 0, 'Здоровье <= 0');
assert(mob.state === 'dead', 'Состояние: dead');

// Тест 6: Дропы
const dropsMob = new Mob('mossback', 0, 64, 0);
const drops = dropsMob.getDrops();
assert(drops.length > 0, 'Моб имеет добычу');
assert(drops.some(d => d.id === 'leather' || d.id === 'raw_mossback_meat'), 'Дроп содержит ожидаемые предметы');

// Тест 7: Выбор моба для спавна
const selected = selectMobForSpawn('plains', false, 'passive');
assert(selected !== null, 'Мирный моб выбран для равнины днём');
assert(selected.category === 'passive', 'Выбран мирный моб');

const selectedNight = selectMobForSpawn('plains', true, 'hostile');
assert(selectedNight !== null, 'Враждебный моб выбран для равнины ночью');
assert(selectedNight.category === 'hostile', 'Выбран враждебный моб');

// Тест 8: Менеджер мобов
const world = new World(12345, 0);
const manager = new MobManager(world);
const spawnedMob = manager.spawn('mossback', 0, 80, 0);
assert(spawnedMob !== null, 'Моб создан через менеджер');
assert(manager.getAll().length === 1, 'В менеджере 1 моб');

// Тест 9: Лимит мобов
for (let i = 0; i < 60; i++) {
    manager.spawn('mossback', i, 80, 0);
}
assert(manager.getAll().length <= 50, `Лимит мобов соблюдён (${manager.getAll().length})`);

// Тест 10: Сериализация
const serialized = manager.serialize();
assert(serialized.length === manager.getAll().length, 'Сериализация мобов');
const restored = MobManager.deserialize(serialized, world);
assert(restored.getAll().length === manager.getAll().length, 'Десериализация мобов');

// Тест 11: Разные поведения
const behaviors = new Set();
for (const mob of allMobs) {
    if (mob.behavior) behaviors.add(mob.behavior);
}
assert(behaviors.size >= 5, `Есть ${behaviors.size} различных поведений (минимум 5)`);

// Тест 12: Летающие мобы
const flyingMobs = allMobs.filter(m => m.flying);
assert(flyingMobs.length >= 2, `Есть ${flyingMobs.length} летающих мобов`);

// Тест 13: Водные мобы
const aquaticMobs = allMobs.filter(m => m.aquatic);
assert(aquaticMobs.length >= 2, `Есть ${aquaticMobs.length} водных мобов`);

// Тест 14: Ездовые животные
const rideable = allMobs.filter(m => m.rideable);
assert(rideable.length >= 1, `Есть ${rideable.length} ездовых животных`);

// Тест 15: Приручаемые
const tameable = allMobs.filter(m => m.tameable);
assert(tameable.length >= 1, `Есть ${tameable.length} приручаемых мобов`);

console.log('\nВсе тесты мобов пройдены!');
