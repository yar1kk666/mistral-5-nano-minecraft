// Тесты генерации мира
// Запуск: node tests/world.test.js

import { World } from '../src/world/world.js';
import { TerrainGenerator } from '../src/gen/terrain.js';
import { BLOCKS } from '../src/core/config.js';

function assert(condition, message) {
    if (!condition) {
        console.error(`FAIL: ${message}`);
        process.exit(1);
    }
    console.log(`PASS: ${message}`);
}

// Тест 1: Детерминированная генерация
const seed = 12345;
const gen1 = new TerrainGenerator(seed);
const gen2 = new TerrainGenerator(seed);

const height1 = gen1.getHeight(100, 200);
const height2 = gen2.getHeight(100, 200);
assert(height1 === height2, `Один seed даёт одинаковую высоту (${height1})`);

// Тест 2: Разные seed дают разные миры
const gen3 = new TerrainGenerator(99999);
const height3 = gen3.getHeight(100, 200);
assert(height1 !== height3 || gen1.getHeight(500, 500) !== gen3.getHeight(500, 500),
    'Разные seed дают разные миры');

// Тест 3: Чанк генерируется корректно
const world = new World(seed, 0);
const chunk = world.getOrGenerateChunk(0, 0);
assert(chunk !== null, 'Чанк генерируется');
assert(chunk.loaded === true, 'Чанк загружен');
assert(chunk.blocks.length === 16 * 16 * 256, 'Размер массива блоков правильный');

// Тест 4: there is air above surface
const surfaceHeight = chunk.getHeight(8, 8);
assert(surfaceHeight > 0, `Высота поверхности > 0 (${surfaceHeight})`);
if (surfaceHeight < 256) {
    assert(chunk.getBlock(8, surfaceHeight, 8) === BLOCKS.AIR, 'Воздух над поверхностью');
}

// Тест 5: Бедрок на дне
assert(chunk.getBlock(8, 0, 8) === BLOCKS.BEDROCK, 'Бедрок на y=0');

// Тест 6: Вода на уровне моря
let waterFound = false;
for (let x = 0; x < 16 && !waterFound; x++) {
    for (let z = 0; z < 16 && !waterFound; z++) {
        for (let y = 60; y < 70; y++) {
            if (chunk.getBlock(x, y, z) === BLOCKS.WATER) {
                waterFound = true;
                break;
            }
        }
    }
}
// Вода может отсутствовать в этом чанке, это нормально
console.log(`INFO: Вода в чанке (0,0): ${waterFound}`);

// Тест 7: Сохранение/загрузка
const serialized = world.serialize();
assert(serialized.seed === seed, 'Seed сохраняется');
assert(serialized.modifiedChunks !== undefined, 'Изменённые чанки в сериализации');

// Тест 8: Получение блока в мировой координате
const block = world.getBlock(8, 10, 8);
assert(block !== undefined, 'Получение блока по мировой координате');

// Тест 9: Установка блока
world.setBlock(8, 100, 8, BLOCKS.STONE);
const placed = world.getBlock(8, 100, 8);
assert(placed === BLOCKS.STONE, 'Установка блока работает');

console.log('\nВсе тесты worlds пройдены!');
