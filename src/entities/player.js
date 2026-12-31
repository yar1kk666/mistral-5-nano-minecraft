// Игрок
import { CONFIG, BLOCKS } from '../core/config.js';
import { isSolid } from '../world/blocks.js';
import { Inventory } from '../items/inventory.js';

const GRAVITY = CONFIG.player.gravity;
const TERMINAL_VELOCITY = CONFIG.player.terminalVelocity;
const JUMP_VELOCITY = CONFIG.player.jumpVelocity;
const WALK_SPEED = CONFIG.player.walkSpeed;
const SPRINT_SPEED = CONFIG.player.sprintSpeed;
const SNEAK_SPEED = CONFIG.player.sneakSpeed;
const FLY_SPEED = CONFIG.player.flySpeed;
const PLAYER_WIDTH = CONFIG.player.width;
const PLAYER_HEIGHT = CONFIG.player.height;
const EYE_HEIGHT = CONFIG.player.eyeHeight;

export class Player {
    constructor(world) {
        this.world = world;
        
        // Позиция (ноги)
        this.position = [0.5, 80, 0.5];
        // Предыдущая позиция для интерполяции
        this.prevPosition = [0.5, 80, 0.5];
        // Скорость
        this.velocity = [0, 0, 0];
        // Ориентация
        this.yaw = 0;
        this.pitch = 0;
        
        // Состояние
        this.onGround = false;
        this.inWater = false;
        this.inLava = false;
        this.sneaking = false;
        this.sprinting = false;
        this.flying = false; // творческий полёт
        
        // Выживание
        this.health = CONFIG.player.maxHealth;
        this.maxHealth = CONFIG.player.maxHealth;
        this.hunger = CONFIG.player.maxHunger;
        this.saturation = 5.0;
        this.air = CONFIG.player.maxAir;
        this.experience = 0;
        this.level = 0;
        
        // Инвентарь
        this.inventory = new Inventory();
        this.selectedSlot = 0;
        
        // Режим игры
        this.gameMode = 'survival'; // 'survival' или 'creative'
        
        // Raycast для выбора блока
        this.targetBlock = null;
    }

    getEyePosition() {
        return [
            this.position[0],
            this.position[1] + EYE_HEIGHT,
            this.position[2],
        ];
    }

    getLookVector() {
        const cosPitch = Math.cos(this.pitch);
        return [
            cosPitch * Math.sin(this.yaw),
            Math.sin(this.pitch),
            cosPitch * Math.cos(this.yaw),
        ];
    }

    // АABB игрока
    getBoundingBox(pos = this.position) {
        const halfWidth = PLAYER_WIDTH / 2;
        return {
            minX: pos[0] - halfWidth,
            minY: pos[1],
            minZ: pos[2] - halfWidth,
            maxX: pos[0] + halfWidth,
            maxY: pos[1] + PLAYER_HEIGHT,
            maxZ: pos[2] + halfWidth,
        };
    }

    // Проверка коллизии с блоками
    checkCollision(box) {
        const minX = Math.floor(box.minX);
        const maxX = Math.floor(box.maxX);
        const minY = Math.floor(box.minY);
        const maxY = Math.floor(box.maxY);
        const minZ = Math.floor(box.minZ);
        const maxZ = Math.floor(box.maxZ);
        
        for (let x = minX; x <= maxX; x++) {
            for (let y = minY; y <= maxY; y++) {
                for (let z = minZ; z <= maxZ; z++) {
                    if (isSolid(this.world.getBlock(x, y, z))) {
                        return { x, y, z };
                    }
                }
            }
        }
        return null;
    }

    // Движение с коллизиями
    move(dx, dy, dz) {
        const box = this.getBoundingBox();
        
        // Движение по X
        if (dx !== 0) {
            const newBox = { ...box, minX: box.minX + dx, maxX: box.maxX + dx };
            const collision = this.checkCollision(newBox);
            if (!collision) {
                this.position[0] += dx;
            } else {
                // Snap к блоку
                if (dx > 0) {
                    this.position[0] = collision.x - PLAYER_WIDTH / 2 - 0.001;
                } else {
                    this.position[0] = collision.x + 1 + PLAYER_WIDTH / 2 + 0.001;
                }
                this.velocity[0] = 0;
            }
        }
        
        // Движение по Z
        if (dz !== 0) {
            const newBox = { ...this.getBoundingBox(), minZ: box.minZ + dz, maxZ: box.maxZ + dz };
            const collision = this.checkCollision(newBox);
            if (!collision) {
                this.position[2] += dz;
            } else {
                if (dz > 0) {
                    this.position[2] = collision.z - PLAYER_WIDTH / 2 - 0.001;
                } else {
                    this.position[2] = collision.z + 1 + PLAYER_WIDTH / 2 + 0.001;
                }
                this.velocity[2] = 0;
            }
        }
        
        // Движение по Y
        this.onGround = false;
        if (dy !== 0) {
            const newBox = { ...this.getBoundingBox(), minY: box.minY + dy, maxY: box.maxY + dy };
            const collision = this.checkCollision(newBox);
            if (!collision) {
                this.position[1] += dy;
            } else {
                if (dy > 0) {
                    this.position[1] = collision.y - PLAYER_HEIGHT - 0.001;
                } else {
                    this.position[1] = collision.y + 1 + 0.001;
                    this.onGround = true;
                }
                this.velocity[1] = 0;
            }
        }
        
        // Проверка на земле (немного ниже)
        if (!this.onGround && dy <= 0) {
            const groundBox = this.getBoundingBox();
            groundBox.minY -= 0.1;
            groundBox.maxY = groundBox.minY + 0.1;
            if (this.checkCollision(groundBox)) {
                this.onGround = true;
            }
        }
    }

    // Обновление physics tick
    tick(dt) {
        this.prevPosition = [...this.position];
        
        // Проверка жидкостей
        const feetBlock = this.world.getBlock(
            Math.floor(this.position[0]),
            Math.floor(this.position[1] + 0.1),
            Math.floor(this.position[2])
        );
        this.inWater = feetBlock === BLOCKS.WATER;
        this.inLava = feetBlock === BLOCKS.LAVA;
        
        // Голод и воздух
        if (this.gameMode === 'survival') {
            if (this.inWater) {
                this.air--;
                if (this.air <= 0) {
                    this.takeDamage(2);
                }
            } else {
                this.air = CONFIG.player.maxAir;
            }
            
            if (this.inLava) {
                this.takeDamage(4);
            }
        }
        
        // Входные данные (устанавливаются извне)
        const input = this.input || { forward: 0, right: 0, jump: false, sneak: false, sprint: false };
        
        this.sneaking = input.sneak && this.onGround && !this.flying;
        this.sprinting = input.sprint && !this.sneaking && (input.forward > 0);
        
        // Скорость движения
        let speed = WALK_SPEED;
        if (this.sprinting) speed = SPRINT_SPEED;
        if (this.sneaking) speed = SNEAK_SPEED;
        if (this.flying) speed = FLY_SPEED;
        if (this.inWater) speed *= 0.5;
        
        // Направление движения относительно yaw
        const cosYaw = Math.cos(this.yaw);
        const sinYaw = Math.sin(this.yaw);
        
        // Forward: (sin(yaw), cos(yaw)) в XZ
        // Right: (-cos(yaw), sin(yaw)) в XZ
        let moveX = (sinYaw * input.forward - cosYaw * input.right) * speed * (dt / 1000);
        let moveZ = (cosYaw * input.forward + sinYaw * input.right) * speed * (dt / 1000);
        
        // Нормализация диагонали
        const moveLen = Math.hypot(moveX, moveZ);
        if (moveLen > speed * (dt / 1000)) {
            moveX = (moveX / moveLen) * speed * (dt / 1000);
            moveZ = (moveZ / moveLen) * speed * (dt / 1000);
        }
        
        // Вертикальное движение
        let moveY = 0;
        if (this.flying) {
            if (input.jump) moveY = speed * (dt / 1000);
            if (input.sneak) moveY = -speed * (dt / 1000);
            this.velocity[1] = 0;
        } else if (this.inWater) {
            // Плавание
            this.velocity[1] += GRAVITY * 0.1 * (dt / 1000);
            this.velocity[1] = Math.max(this.velocity[1], -2);
            if (input.jump) {
                this.velocity[1] = 3;
            }
            moveY = this.velocity[1] * (dt / 1000);
        } else {
            // Гравитация
            this.velocity[1] += GRAVITY * (dt / 1000);
            if (this.velocity[1] < TERMINAL_VELOCITY) {
                this.velocity[1] = TERMINAL_VELOCITY;
            }
            
            // Прыжок
            if (input.jump && this.onGround) {
                this.velocity[1] = JUMP_VELOCITY;
                this.onGround = false;
            }
            
            moveY = this.velocity[1] * (dt / 1000);
        }
        
        // Применение движения
        this.move(moveX, moveY, moveZ);
        
        // Падение ниже мира
        if (this.position[1] < -10) {
            this.takeDamage(this.maxHealth);
            this.respawn();
        }
        
        // Расход голода при беге
        if (this.sprinting && this.gameMode === 'survival') {
            this.exhaustion = (this.exhaustion || 0) + 0.01;
            if (this.exhaustion >= 4) {
                this.exhaustion = 0;
                if (this.saturation > 0) {
                    this.saturation--;
                } else if (this.hunger > 0) {
                    this.hunger--;
                }
            }
        }
    }

    takeDamage(amount) {
        if (this.gameMode === 'creative') return;
        this.health = Math.max(0, this.health - amount);
        if (this.health <= 0) {
            this.die();
        }
    }

    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
    }

    die() {
        // Выпадение предметов будет в этапе 3
        this.respawn();
    }

    respawn() {
        // Поиск безопасной позиции
        const world = this.world;
        let x = Math.round(this.position[0]);
        let z = Math.round(this.position[2]);
        let y = world.getHeight(x, z) + 2;
        
        this.position = [x + 0.5, y, z + 0.5];
        this.prevPosition = [...this.position];
        this.velocity = [0, 0, 0];
        this.health = this.maxHealth;
        this.hunger = CONFIG.player.maxHunger;
        this.air = CONFIG.player.maxAir;
    }

    // Raycast для выбора блока
    raycast(maxDistance = 5) {
        const origin = this.getEyePosition();
        const dir = this.getLookVector();
        
        let x = Math.floor(origin[0]);
        let y = Math.floor(origin[1]);
        let z = Math.floor(origin[2]);
        
        const stepX = Math.sign(dir[0]) || 1;
        const stepY = Math.sign(dir[1]) || 1;
        const stepZ = Math.sign(dir[2]) || 1;
        
        // DDA алгоритм (Amanatides & Woo). По оси с нулевым направлением шагов нет:
        // деление на ноль давало -Infinity и бесконечный цикл.
        const firstHit = (cell, start, d) => (d === 0 ? Infinity : ((d > 0 ? cell + 1 : cell) - start) / d);
        const tDeltaX = dir[0] === 0 ? Infinity : Math.abs(1 / dir[0]);
        const tDeltaY = dir[1] === 0 ? Infinity : Math.abs(1 / dir[1]);
        const tDeltaZ = dir[2] === 0 ? Infinity : Math.abs(1 / dir[2]);
        
        let tMaxX = firstHit(x, origin[0], dir[0]);
        let tMaxY = firstHit(y, origin[1], dir[1]);
        let tMaxZ = firstHit(z, origin[2], dir[2]);
        
        let faceNormal = [0, 0, 0];
        let t = 0;
        
        while (t <= maxDistance) {
            const block = this.world.getBlock(x, y, z);
            if (block !== BLOCKS.AIR && block !== BLOCKS.WATER) {
                return {
                    block: { x, y, z, id: block },
                    normal: faceNormal,
                    distance: t,
                };
            }
            
            // Шаг по наименьшему tMax
            if (tMaxX < tMaxY && tMaxX < tMaxZ) {
                x += stepX;
                t = tMaxX;
                tMaxX += tDeltaX;
                faceNormal = [-stepX, 0, 0];
            } else if (tMaxY < tMaxZ) {
                y += stepY;
                t = tMaxY;
                tMaxY += tDeltaY;
                faceNormal = [0, -stepY, 0];
            } else {
                z += stepZ;
                t = tMaxZ;
                tMaxZ += tDeltaZ;
                faceNormal = [0, 0, -stepZ];
            }
        }
        
        return null;
    }

    // Интерполированная позиция для рендера
    getInterpolatedPosition(alpha) {
        return [
            this.prevPosition[0] + (this.position[0] - this.prevPosition[0]) * alpha,
            this.prevPosition[1] + (this.position[1] - this.prevPosition[1]) * alpha,
            this.prevPosition[2] + (this.position[2] - this.prevPosition[2]) * alpha,
        ];
    }
}
