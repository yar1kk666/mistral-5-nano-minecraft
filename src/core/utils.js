// Математические утилиты

// Клампинг
export function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

// Линейная интерполяция
export function lerp(a, b, t) {
    return a + (b - a) * t;
}

// Гаширование угла
export function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
}

// Детерминированный RNG (mulberry32)
export function createRNG(seed) {
    let state = seed >>> 0;
    return function() {
        state |= 0;
        state = (state + 0x6D2B79F5) | 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// Хэш строки в число
export function hashString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash |= 0;
    }
    return hash >>> 0;
}

// Координата чанка из блоковой координаты
export function blockToChunk(blockCoord) {
    return Math.floor(blockCoord / 16);
}

// Локальная координата внутри чанка
export function blockToLocal(blockCoord) {
    return ((blockCoord % 16) + 16) % 16;
}

// Ключ чанка
export function chunkKey(cx, cz, dimension = 0) {
    return `${dimension},${cx},${cz}`;
}

// Разбор ключа чанка
export function parseChunkKey(key) {
    const [dimension, cx, cz] = key.split(',').map(Number);
    return { dimension, cx, cz };
}

// Расстояние между двумя точками (2D)
export function distance2D(x1, z1, x2, z2) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    return Math.sqrt(dx * dx + dz * dz);
}

// Проверка, находится ли точка внутри прямоугольника
export function pointInRect(px, pz, minX, minZ, maxX, maxZ) {
    return px >= minX && px <= maxX && pz >= minZ && pz <= maxZ;
}

// Форматирование времени
export function formatTime(ms) {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    if (hours > 0) {
        return `${hours}ч ${minutes % 60}м`;
    }
    if (minutes > 0) {
        return `${minutes}м ${seconds % 60}с`;
    }
    return `${seconds}с`;
}

// Глубокое клонирование объекта
export function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
}

// Генерация случайного seed
export function randomSeed() {
    return Math.floor(Math.random() * 2147483647);
}
