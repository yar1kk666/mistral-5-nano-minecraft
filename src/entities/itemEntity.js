// Предметы, лежащие в мире
import { getItem, getMaxStack } from '../items/items.js';

let nextItemEntityId = 1;

export class ItemEntity {
    constructor(itemId, count, x, y, z) {
        this.id = nextItemEntityId++;
        this.itemId = itemId;
        this.count = count;
        this.position = [x, y, z];
        this.prevPosition = [x, y, z];
        this.velocity = [
            (Math.random() - 0.5) * 0.2,
            0.2 + Math.random() * 0.1,
            (Math.random() - 0.5) * 0.2,
        ];
        this.age = 0; // тики существования
        this.pickupDelay = 10; // тики до возможности подобрать
        this.lifespan = 6000; // тики до исчезновения (5 минут)
        this.bobOffset = Math.random() * Math.PI * 2;
        this.mergeDelay = 0;
    }

    tick(dt, world, player) {
        this.age += dt / 50; //(dt in ms, 50ms per tick)
        this.prevPosition = [...this.position];
        
        // Исчезновение
        if (this.age >= this.lifespan) {
            return false; // пометить для удаления
        }
        
        // Физика
        this.velocity[1] -= 0.04; // гравитация
        this.velocity[1] = Math.max(this.velocity[1], -0.5);
        
        // Трение
        this.velocity[0] *= 0.98;
        this.velocity[2] *= 0.98;
        
        // Движение
        const newX = this.position[0] + this.velocity[0];
        const newY = this.position[1] + this.velocity[1];
        const newZ = this.position[2] + this.velocity[2];
        
        // Проверка коллизий (упрощённая)
        const blockBelow = world.getBlock(
            Math.floor(newX),
            Math.floor(newY - 0.25),
            Math.floor(newZ)
        );
        
        const isSolidBelow = blockBelow !== 0 && blockBelow !== 9 && blockBelow !== 11; // не воздух, вода, лава
        
        if (isSolidBelow && this.velocity[1] <= 0) {
            // На земле
            this.position[1] = Math.floor(newY - 0.25) + 1 + 0.25;
            this.velocity[1] = 0;
            this.velocity[0] *= 0.9;
            this.velocity[2] *= 0.9;
        } else {
            this.position[0] = newX;
            this.position[1] = newY;
            this.position[2] = newZ;
        }
        
        // Притяжение к игроку
        if (this.age > this.pickupDelay && player) {
            const dx = player.position[0] - this.position[0];
            const dy = (player.position[1] + 0.9) - this.position[1];
            const dz = player.position[2] - this.position[2];
            const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
            
            if (dist < 1.5) {
                // Подобрать
                return 'pickup';
            } else if (dist < 5) {
                // Притянуть
                const pull = 0.1;
                this.velocity[0] += (dx / dist) * pull;
                this.velocity[1] += (dy / dist) * pull;
                this.velocity[2] += (dz / dist) * pull;
            }
        }
        
        return true;
    }

    getInterpolatedPosition(alpha) {
        return [
            this.prevPosition[0] + (this.position[0] - this.prevPosition[0]) * alpha,
            this.prevPosition[1] + (this.position[1] - this.prevPosition[1]) * alpha,
            this.prevPosition[2] + (this.position[2] - this.prevPosition[2]) * alpha,
        ];
    }

    canMergeWith(other) {
        if (this.itemId !== other.itemId) return false;
        if (this.age < this.mergeDelay || other.age < other.mergeDelay) return false;
        const maxStack = getMaxStack(this.itemId);
        return this.count + other.count <= maxStack;
    }

    mergeWith(other) {
        this.count += other.count;
        this.age = Math.min(this.age, other.age);
        return other;
    }

    serialize() {
        return {
            itemId: this.itemId,
            count: this.count,
            position: this.position,
            age: this.age,
        };
    }

    static deserialize(data) {
        const entity = new ItemEntity(data.itemId, data.count, ...data.position);
        entity.age = data.age || 0;
        entity.pickupDelay = 0;
        return entity;
    }
}

// Менеджер предметов в мире
export class ItemEntityManager {
    constructor(world) {
        this.world = world;
        this.entities = [];
        this.listeners = [];
    }

    spawn(itemId, count, x, y, z) {
        // Проверка на слияние с существующими
        for (const entity of this.entities) {
            if (entity.canMergeWith({ itemId, count, age: 0, mergeDelay: 0 })) {
                const dx = entity.position[0] - x;
                const dy = entity.position[1] - y;
                const dz = entity.position[2] - z;
                if (dx * dx + dy * dy + dz * dz < 4) { // в пределах 2 блоков
                    entity.count += count;
                    return entity;
                }
            }
        }
        
        const entity = new ItemEntity(itemId, count, x, y, z);
        this.entities.push(entity);
        return entity;
    }

    tick(dt, player) {
        const toRemove = [];
        const toPickup = [];
        
        for (let i = 0; i < this.entities.length; i++) {
            const entity = this.entities[i];
            const result = entity.tick(dt, this.world, player);
            
            if (result === false) {
                toRemove.push(i);
            } else if (result === 'pickup' && player) {
                toPickup.push({ entity, index: i });
            }
        }
        
        // Удаление
        for (let i = toRemove.length - 1; i >= 0; i--) {
            this.entities.splice(toRemove[i], 1);
        }
        
        // Подбор игроком
        for (const { entity, index } of toPickup) {
            const remainder = player.inventory?.addItem(entity.itemId, entity.count) || 0;
            if (remainder < entity.count) {
                // Частично или полностью подобрано
                entity.count = remainder;
                if (entity.count <= 0) {
                    this.entities.splice(index, 1);
                }
                this.listeners.forEach(cb => cb('pickup', entity));
            }
        }
        
        // Слияние близких предметов
        this.mergeNearby();
    }

    mergeNearby() {
        for (let i = 0; i < this.entities.length; i++) {
            for (let j = i + 1; j < this.entities.length; j++) {
                const a = this.entities[i];
                const b = this.entities[j];
                if (a.canMergeWith(b)) {
                    const dx = a.position[0] - b.position[0];
                    const dy = a.position[1] - b.position[1];
                    const dz = a.position[2] - b.position[2];
                    if (dx * dx + dy * dy + dz * dz < 1) {
                        a.mergeWith(b);
                        this.entities.splice(j, 1);
                        j--;
                    }
                }
            }
        }
    }

    on(event, callback) {
        this.listeners.push(callback);
    }

    serialize() {
        return this.entities.map(e => e.serialize());
    }

    static deserialize(data, world) {
        const manager = new ItemEntityManager(world);
        manager.entities = data.map(d => ItemEntity.deserialize(d));
        return manager;
    }

    getAll() {
        return this.entities;
    }

    clear() {
        this.entities = [];
    }
}
