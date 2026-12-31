// Сущность моба с ИИ
import { getMobType, selectMobForSpawn } from './mobs.js';
import { isSolid } from '../world/blocks.js';
import { BLOCKS } from '../core/config.js';

let nextMobId = 1;

export class Mob {
    constructor(typeId, x, y, z) {
        this.id = nextMobId++;
        this.typeId = typeId;
        this.type = getMobType(typeId);
        
        this.position = [x, y, z];
        this.prevPosition = [x, y, z];
        this.velocity = [0, 0, 0];
        this.yaw = Math.random() * Math.PI * 2;
        
        this.health = this.type.health;
        this.maxHealth = this.type.health;
        
        this.onGround = false;
        this.inWater = false;
        this.target = null; // игрок или другой моб
        this.state = 'idle'; // idle, wander, chase, attack, flee, dead
        this.stateTime = 0;
        
        this.wanderTarget = null;
        this.attackCooldown = 0;
        this.hurtTime = 0;
        this.deathTime = 0;
        
        this.age = 0;
        this.despawnDistance = 128; // блоки
        
        // Для ИИ
        this.path = [];
        this.pathIndex = 0;
        this.lastPathTime = 0;
        
        // Анимация
        this.walkPhase = Math.random() * Math.PI * 2;
        this.isWalking = false;
    }

    getBoundingBox() {
        const halfWidth = this.type.width / 2;
        return {
            minX: this.position[0] - halfWidth,
            minY: this.position[1],
            minZ: this.position[2] - halfWidth,
            maxX: this.position[0] + halfWidth,
            maxY: this.position[1] + this.type.height,
            maxZ: this.position[2] + halfWidth,
        };
    }

    takeDamage(amount, source = null) {
        if (this.health <= 0) return;
        
        this.health -= amount;
        this.hurtTime = 10; // тики
        
        // Нейтральные и враждебные мобы злятся при атаке
        if ((this.type.temperament === 'neutral' || this.type.category === 'hostile') && source) {
            this.target = source;
            this.state = 'chase';
        }
        
        // Бегство при низком здоровье
        if (this.health < this.maxHealth * 0.3 && this.type.category === 'passive') {
            this.state = 'flee';
            this.target = source;
        }
        
        if (this.health <= 0) {
            this.die();
        }
    }

    die() {
        this.state = 'dead';
        this.deathTime = 20; // тики до исчезновения
    }

    canSee(target, world) {
        // Простая проверка видимости через raycast
        const dx = target.position[0] - this.position[0];
        const dy = (target.position[1] + 1) - (this.position[1] + this.type.height * 0.8);
        const dz = target.position[2] - this.position[2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        
        if (dist > 16) return false;
        
        // Проверка блоков на пути
        const steps = Math.ceil(dist * 2);
        for (let i = 1; i < steps; i++) {
            const t = i / steps;
            const x = Math.floor(this.position[0] + dx * t);
            const y = Math.floor(this.position[1] + this.type.height * 0.8 + dy * t);
            const z = Math.floor(this.position[2] + dz * t);
            if (isSolid(world.getBlock(x, y, z))) return false;
        }
        
        return true;
    }

    distanceTo(target) {
        const dx = target.position[0] - this.position[0];
        const dy = target.position[1] - this.position[1];
        const dz = target.position[2] - this.position[2];
        return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }

    tick(dt, world, player, mobs) {
        this.age += dt / 50;
        this.prevPosition = [...this.position];
        
        if (this.state === 'dead') {
            this.deathTime -= dt / 50;
            return this.deathTime > 0;
        }
        
        if (this.hurtTime > 0) this.hurtTime -= dt / 50;
        if (this.attackCooldown > 0) this.attackCooldown -= dt / 50;
        
        // Проверка дистанции до игрока (despawn)
        if (player) {
            const distToPlayer = this.distanceTo(player);
            if (distToPlayer > this.despawnDistance && this.type.category !== 'passive') {
                return false; // удалить
            }
        }
        
        // Поиск цели
        this.updateTarget(player, mobs, world);
        
        // Поведение в зависимости от состояния
        switch (this.state) {
            case 'idle':
                this.tickIdle(dt, world);
                break;
            case 'wander':
                this.tickWander(dt, world);
                break;
            case 'chase':
                this.tickChase(dt, world, player);
                break;
            case 'attack':
                this.tickAttack(dt, world, player);
                break;
            case 'flee':
                this.tickFlee(dt, world);
                break;
        }
        
        // Физика
        this.applyPhysics(dt, world);
        
        // Анимация
        const moved = Math.abs(this.position[0] - this.prevPosition[0]) +
                      Math.abs(this.position[2] - this.prevPosition[2]);
        this.isWalking = moved > 0.001;
        if (this.isWalking) {
            this.walkPhase += dt * 0.01;
        }
        
        return true;
    }

    updateTarget(player, mobs, world) {
        // Потеря цели
        if (this.target) {
            const dist = this.distanceTo(this.target);
            if (dist > 24 || !this.canSee(this.target, world)) {
                this.target = null;
                if (this.state === 'chase' || this.state === 'attack') {
                    this.state = 'idle';
                }
            }
        }
        
        // Поиск новой цели
        if (!this.target && player && this.type.category !== 'passive') {
            const distToPlayer = this.distanceTo(player);
            const detectionRange = this.type.behavior === 'ambusher' ? 8 : 16;
            
            if (distToPlayer < detectionRange && this.canSee(player, world)) {
                // Проверка освещения для ночных мобов
                if (this.type.spawnLight !== undefined) {
                    const light = this.getLightLevel(world);
                    if (light > this.type.spawnLight && this.type.category === 'hostile') {
                        // Слишком светло для спавна, но если уже создан — остаётся
                    }
                }
                this.target = player;
                this.state = 'chase';
            }
        }
        
        // Стадное поведение: следовать за сородичами
        if (this.state === 'chase' && this.target && mobs) {
            for (const mob of mobs) {
                if (mob === this || mob.typeId !== this.typeId) continue;
                if (mob.target === this.target && this.distanceTo(mob) < 8) {
                    // Присоединиться к стае
                    break;
                }
            }
        }
    }

    getLightLevel(world) {
        const x = Math.floor(this.position[0]);
        const y = Math.floor(this.position[1] + this.type.height / 2);
        const z = Math.floor(this.position[2]);
        // Упрощённо: считаем по времени суток
        return world.isDayTime() ? 15 : 4;
    }

    tickIdle(dt, world) {
        this.stateTime += dt / 50;
        this.velocity[0] *= 0.9;
        this.velocity[2] *= 0.9;
        
        // Случайная смена состояния
        if (this.stateTime > 40 + Math.random() * 80) {
            if (Math.random() < 0.5) {
                this.state = 'wander';
                this.pickWanderTarget(world);
            }
            this.stateTime = 0;
        }
    }

    tickWander(dt, world) {
        if (!this.wanderTarget) {
            this.state = 'idle';
            return;
        }
        
        const dx = this.wanderTarget[0] - this.position[0];
        const dz = this.wanderTarget[2] - this.position[2];
        const dist = Math.sqrt(dx * dx + dz * dz);
        
        if (dist < 0.5) {
            this.state = 'idle';
            this.wanderTarget = null;
            return;
        }
        
        const speed = this.type.speed * 0.5;
        this.velocity[0] = (dx / dist) * speed;
        this.velocity[2] = (dz / dist) * speed;
        this.yaw = Math.atan2(dx, dz);
    }

    pickWanderTarget(world) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 5 + Math.random() * 10;
        const tx = this.position[0] + Math.cos(angle) * dist;
        const tz = this.position[2] + Math.sin(angle) * dist;
        const ty = world.getHeight(Math.floor(tx), Math.floor(tz)) + 1;
        this.wanderTarget = [tx, ty, tz];
    }

    tickChase(dt, world, player) {
        if (!this.target) {
            this.state = 'idle';
            return;
        }
        
        const dist = this.distanceTo(this.target);
        const attackRange = this.type.attackRange || 1.5;
        
        if (dist <= attackRange) {
            this.state = 'attack';
            return;
        }
        
        // Движение к цели
        const dx = this.target.position[0] - this.position[0];
        const dy = this.target.position[1] - this.position[1];
        const dz = this.target.position[2] - this.position[2];
        const len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
        
        const speed = this.type.speed;
        
        if (this.type.flying) {
            this.velocity[0] = (dx / len) * speed;
            this.velocity[1] = (dy / len) * speed * 0.5;
            this.velocity[2] = (dz / len) * speed;
        } else if (this.type.aquatic && this.inWater) {
            this.velocity[0] = (dx / len) * speed;
            this.velocity[1] = (dy / len) * speed * 0.5;
            this.velocity[2] = (dz / len) * speed;
        } else {
            this.velocity[0] = (dx / len) * speed;
            this.velocity[2] = (dz / len) * speed;
            
            // Прыжок через препятствия
            if (this.onGround && Math.abs(dy) > 0.5 && dy > 0) {
                this.velocity[1] = 0.5;
            }
        }
        
        this.yaw = Math.atan2(dx, dz);
    }

    tickAttack(dt, world, player) {
        if (!this.target) {
            this.state = 'idle';
            return;
        }
        
        const dist = this.distanceTo(this.target);
        const attackRange = this.type.attackRange || 1.5;
        
        if (dist > attackRange * 1.5) {
            this.state = 'chase';
            return;
        }
        
        // Остановка
        this.velocity[0] *= 0.8;
        this.velocity[2] *= 0.8;
        
        // Атака
        if (this.attackCooldown <= 0) {
            this.performAttack(world, this.target);
            this.attackCooldown = 20; // 1 секунда
        }
        
        // Поворот к цели
        const dx = this.target.position[0] - this.position[0];
        const dz = this.target.position[2] - this.position[2];
        this.yaw = Math.atan2(dx, dz);
    }

    performAttack(world, target) {
        if (this.type.explodes) {
            // Взрыв
            this.explode(world);
            return;
        }
        
        if (this.type.ranged) {
            // Дистанционная атака — создаём снаряд
            this.fireProjectile(target);
            return;
        }
        
        if (this.type.summons && this.attackCooldown <= 0) {
            // Призыв помощников
            this.summonHelpers(world);
            return;
        }
        
        // Ближний бой
        if (target.takeDamage) {
            target.takeDamage(this.type.damage || 2, this);
        }
    }

    explode(world) {
        const radius = this.type.explosionRadius || 3;
        const x = Math.floor(this.position[0]);
        const y = Math.floor(this.position[1]);
        const z = Math.floor(this.position[2]);
        
        // Повреждение блока
        for (let dx = -radius; dx <= radius; dx++) {
            for (let dy = -radius; dy <= radius; dy++) {
                for (let dz = -radius; dz <= radius; dz++) {
                    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
                    if (dist > radius) continue;
                    if (Math.random() < 0.3) {
                        world.setBlock(x + dx, y + dy, z + dz, BLOCKS.AIR);
                    }
                }
            }
        }
        
        // Урон игроку
        if (this.target && this.target.takeDamage) {
            const dist = this.distanceTo(this.target);
            if (dist < radius * 2) {
                this.target.takeDamage(this.type.damage || 8);
            }
        }
        
        this.die();
    }

    fireProjectile(target) {
        // Заглушка — снаряды будут в следующем этапе
        if (target.takeDamage) {
            const dist = this.distanceTo(target);
            if (dist < (this.type.attackRange || 8)) {
                target.takeDamage(this.type.damage || 2, this);
            }
        }
    }

    summonHelpers(world) {
        // Заглушка — призыв мобов будет в следующем этапе
        this.attackCooldown = this.type.summonCooldown || 200;
    }

    tickFlee(dt, world) {
        if (!this.target) {
            this.state = 'idle';
            return;
        }
        
        // Бегство от цели
        const dx = this.position[0] - this.target.position[0];
        const dz = this.position[2] - this.target.position[2];
        const len = Math.sqrt(dx * dx + dz * dz) || 1;
        
        const speed = this.type.speed * 1.5;
        this.velocity[0] = (dx / len) * speed;
        this.velocity[2] = (dz / len) * speed;
        this.yaw = Math.atan2(dx, dz);
        
        // Прекращение бегства при большой дистанции
        if (this.distanceTo(this.target) > 20) {
            this.target = null;
            this.state = 'idle';
        }
    }

    applyPhysics(dt, world) {
        // Гравитация
        if (!this.type.flying && !this.inWater) {
            this.velocity[1] -= 0.08;
            this.velocity[1] = Math.max(this.velocity[1], -1.0);
        }
        
        // Проверка воды
        const feetBlock = world.getBlock(
            Math.floor(this.position[0]),
            Math.floor(this.position[1] + 0.1),
            Math.floor(this.position[2])
        );
        this.inWater = feetBlock === BLOCKS.WATER;
        
        if (this.inWater && !this.type.aquatic) {
            this.velocity[1] = Math.min(this.velocity[1] + 0.04, 0.2);
            this.velocity[0] *= 0.8;
            this.velocity[2] *= 0.8;
        }
        
        // Движение с коллизиями (упрощённое)
        const dtSec = dt / 1000;
        const moveX = this.velocity[0] * dtSec * 20;
        const moveY = this.velocity[1] * dtSec * 20;
        const moveZ = this.velocity[2] * dtSec * 20;
        
        this.tryMove(moveX, moveY, moveZ, world);
        
        // Трение
        if (this.onGround) {
            this.velocity[0] *= 0.9;
            this.velocity[2] *= 0.9;
        }
    }

    tryMove(dx, dy, dz, world) {
        const box = this.getBoundingBox();
        const halfWidth = this.type.width / 2;
        
        // X
        if (dx !== 0) {
            const newX = this.position[0] + dx;
            const testBox = {
                minX: newX - halfWidth, maxX: newX + halfWidth,
                minY: box.minY, maxY: box.maxY,
                minZ: box.minZ, maxZ: box.maxZ,
            };
            if (!this.collides(testBox, world)) {
                this.position[0] = newX;
            } else {
                this.velocity[0] = 0;
            }
        }
        
        // Z
        if (dz !== 0) {
            const newZ = this.position[2] + dz;
            const testBox = {
                minX: box.minX, maxX: box.maxX,
                minY: box.minY, maxY: box.maxY,
                minZ: newZ - halfWidth, maxZ: newZ + halfWidth,
            };
            if (!this.collides(testBox, world)) {
                this.position[2] = newZ;
            } else {
                this.velocity[2] = 0;
            }
        }
        
        // Y
        this.onGround = false;
        if (dy !== 0) {
            const newY = this.position[1] + dy;
            const testBox = {
                minX: box.minX, maxX: box.maxX,
                minY: newY, maxY: newY + this.type.height,
                minZ: box.minZ, maxZ: box.maxZ,
            };
            if (!this.collides(testBox, world)) {
                this.position[1] = newY;
            } else {
                if (dy < 0) this.onGround = true;
                this.velocity[1] = 0;
            }
        }
        
        // Проверка на земле
        if (dy <= 0) {
            const groundBox = {
                minX: box.minX, maxX: box.maxX,
                minY: box.minY - 0.1, maxY: box.minY,
                minZ: box.minZ, maxZ: box.maxZ,
            };
            if (this.collides(groundBox, world)) {
                this.onGround = true;
            }
        }
    }

    collides(box, world) {
        const minX = Math.floor(box.minX);
        const maxX = Math.floor(box.maxX);
        const minY = Math.floor(box.minY);
        const maxY = Math.floor(box.maxY);
        const minZ = Math.floor(box.minZ);
        const maxZ = Math.floor(box.maxZ);
        
        for (let x = minX; x <= maxX; x++) {
            for (let y = minY; y <= maxY; y++) {
                for (let z = minZ; z <= maxZ; z++) {
                    if (isSolid(world.getBlock(x, y, z))) return true;
                }
            }
        }
        return false;
    }

    getInterpolatedPosition(alpha) {
        return [
            this.prevPosition[0] + (this.position[0] - this.prevPosition[0]) * alpha,
            this.prevPosition[1] + (this.position[1] - this.prevPosition[1]) * alpha,
            this.prevPosition[2] + (this.position[2] - this.prevPosition[2]) * alpha,
        ];
    }

    getDrops() {
        const drops = [];
        for (const drop of this.type.drops || []) {
            if (drop.chance !== undefined && Math.random() > drop.chance) continue;
            drops.push({ id: drop.id, count: drop.count || 1 });
        }
        return drops;
    }

    serialize() {
        return {
            typeId: this.typeId,
            position: this.position,
            health: this.health,
            yaw: this.yaw,
        };
    }

    static deserialize(data) {
        const mob = new Mob(data.typeId, ...data.position);
        mob.health = data.health;
        mob.yaw = data.yaw || 0;
        return mob;
    }
}

// Менеджер мобов
export class MobManager {
    constructor(world) {
        this.world = world;
        this.mobs = [];
        this.maxMobs = 50;
        this.spawnTimer = 0;
        this.spawnInterval = 100; // тики между попытками спавна
    }

    spawn(typeId, x, y, z) {
        if (this.mobs.length >= this.maxMobs) return null;
        const mob = new Mob(typeId, x, y, z);
        this.mobs.push(mob);
        return mob;
    }

    tick(dt, player, itemManager = null) {
        this.spawnTimer += dt / 50;
        
        // Спавн мобов
        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnTimer = 0;
            this.trySpawn(player);
        }
        
        // Обновление мобов
        const toRemove = [];
        for (let i = 0; i < this.mobs.length; i++) {
            const mob = this.mobs[i];
            const alive = mob.tick(dt, this.world, player, this.mobs);
            if (!alive) {
                toRemove.push(i);
            }
        }
        
        for (let i = toRemove.length - 1; i >= 0; i--) {
            const mob = this.mobs[toRemove[i]];
            // Дроп при смерти
            if (mob.state === 'dead' && mob.health <= 0 && itemManager) {
                const drops = mob.getDrops();
                for (const drop of drops) {
                    itemManager.spawn(
                        drop.id,
                        drop.count,
                        mob.position[0],
                        mob.position[1] + 0.5,
                        mob.position[2]
                    );
                }
            }
            this.mobs.splice(toRemove[i], 1);
        }
    }

    trySpawn(player) {
        if (!player) return;
        if (this.mobs.length >= this.maxMobs) return;
        
        // Случайная позиция вокруг игрока
        const angle = Math.random() * Math.PI * 2;
        const dist = 16 + Math.random() * 32;
        const x = player.position[0] + Math.cos(angle) * dist;
        const z = player.position[2] + Math.sin(angle) * dist;
        const y = this.world.getHeight(Math.floor(x), Math.floor(z)) + 1;
        
        // Проверка что позиция валидна
        const block = this.world.getBlock(Math.floor(x), y, Math.floor(z));
        if (isSolid(block)) return;
        
        // Определение биома (упрощённо)
        const biomeId = 'plains'; // TODO: реальное определение биома
        const isNight = !this.world.isDayTime();
        
        // Выбор категории: ночью больше враждебных
        let category = 'mixed';
        if (isNight) category = 'hostile';
        else category = Math.random() < 0.7 ? 'passive' : 'hostile';
        
        // Выбор типа моба
        const mobType = selectMobForSpawn(biomeId, isNight, category === 'mixed' ? null : category);
        if (!mobType) return;
        
        this.spawn(mobType.id, x, y, z);
    }

    dropLoot(mob) {
        const drops = mob.getDrops();
        // Дроп создаётся через ItemEntityManager (передаётся извне)
        return drops;
    }

    getAll() {
        return this.mobs;
    }

    clear() {
        this.mobs = [];
    }

    serialize() {
        return this.mobs.map(m => m.serialize());
    }

    static deserialize(data, world) {
        const manager = new MobManager(world);
        manager.mobs = data.map(d => Mob.deserialize(d));
        return manager;
    }
}
