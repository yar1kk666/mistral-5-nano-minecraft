// Aether Voxels — главная точка входа
import { CONFIG, BLOCKS } from './core/config.js';
import { GameLoop } from './core/loop.js';
import { World } from './world/world.js';
import { Renderer } from './render/renderer.js';
import { Player } from './entities/player.js';
import { ItemEntityManager } from './entities/itemEntity.js';
import { MobManager } from './entities/mob.js';
import { saveManager } from './save/save.js';
import { CHUNK_SIZE } from './world/chunk.js';
import { randomSeed, blockToChunk } from './core/utils.js';
import { getBlockDrops, getBlockProps } from './world/blocks.js';
import { getItem } from './items/items.js';

class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.world = null;
        this.player = null;
        this.renderer = null;
        this.loop = null;
        this.itemManager = null;
        this.mobManager = null;
        this.currentWorldData = null;
        
        this.keys = {};
        this.mouseDown = { left: false, right: false };
        this.pointerLocked = false;
        
        this.lastChunkUpdate = 0;
        this.chunkUpdateInterval = 0;
        this.lastSaveTime = 0;
        this.autosaveInterval = 30000; // 30 секунд
        
        // Прогресс разрушения блока
        this.breakingBlock = null;
        this.breakingProgress = 0;
        
        this.init();
    }

    async init() {
        this.setupUI();
        this.setupInput();
        
        // Инициализация сохранений
        try {
            await saveManager.init();
        } catch (e) {
            console.warn('IndexedDB не доступен:', e);
        }
        
        this.showScreen('main-menu');
    }

    setupUI() {
        document.getElementById('btn-singleplayer').addEventListener('click', async () => {
            this.showScreen('world-select');
            await this.loadWorldList();
        });
        document.getElementById('btn-back-menu').addEventListener('click', () => {
            this.showScreen('main-menu');
        });
        document.getElementById('btn-create-world').addEventListener('click', () => {
            this.showScreen('create-world');
        });
        document.getElementById('btn-create-cancel').addEventListener('click', () => {
            this.showScreen('world-select');
        });
        document.getElementById('btn-create-confirm').addEventListener('click', () => {
            this.createWorld();
        });
        document.getElementById('btn-resume').addEventListener('click', () => {
            this.resume();
        });
        document.getElementById('btn-save-quit').addEventListener('click', () => {
            this.saveAndQuit();
        });
        document.getElementById('btn-inventory-close').addEventListener('click', () => {
            this.closeInventory();
        });
    }

    setupInput() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            if (e.code === 'Escape') {
                if (this.pointerLocked) {
                    document.exitPointerLock();
                } else if (this.world && this.loop?.running) {
                    this.pause();
                }
            }
            
            if (e.code === 'KeyE' && this.world && this.loop?.running) {
                this.toggleInventory();
            }
            
            if (e.code === 'F3') {
                e.preventDefault();
                document.getElementById('debug-info').classList.toggle('hidden');
            }
            
            if (e.code.startsWith('Digit')) {
                const num = parseInt(e.code.replace('Digit', ''));
                if (num >= 1 && num <= 9) {
                    this.player.selectedSlot = num - 1;
                    this.player.inventory.setSelected(num - 1);
                    this.updateHotbar();
                }
            }
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
        
        this.canvas.addEventListener('click', () => {
            if (this.world && !this.pointerLocked && this.loop?.running) {
                this.canvas.requestPointerLock();
            }
        });
        
        document.addEventListener('pointerlockchange', () => {
            this.pointerLocked = document.pointerLockElement === this.canvas;
            if (!this.pointerLocked && this.world && this.loop?.running) {
                const invOpen = !document.getElementById('inventory-screen').classList.contains('hidden');
                if (!invOpen) this.pause();
            }
        });
        
        document.addEventListener('mousemove', (e) => {
            if (this.pointerLocked && this.player) {
                this.player.yaw -= e.movementX * 0.002;
                this.player.pitch -= e.movementY * 0.002;
                this.player.pitch = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, this.player.pitch));
            }
        });
        
        document.addEventListener('mousedown', (e) => {
            if (!this.pointerLocked) return;
            if (e.button === 0) {
                this.mouseDown.left = true;
                this.breakingBlock = null;
                this.breakingProgress = 0;
            }
            if (e.button === 2) this.mouseDown.right = true;
        });
        
        document.addEventListener('mouseup', (e) => {
            if (e.button === 0) {
                this.mouseDown.left = false;
                this.breakingBlock = null;
                this.breakingProgress = 0;
            }
            if (e.button === 2) this.mouseDown.right = false;
        });
        
        document.addEventListener('contextmenu', (e) => e.preventDefault());
        
        document.addEventListener('wheel', (e) => {
            if (!this.pointerLocked || !this.player) return;
            const dir = e.deltaY > 0 ? 1 : -1;
            this.player.selectedSlot = (this.player.selectedSlot + dir + 9) % 9;
            this.player.inventory.setSelected(this.player.selectedSlot);
            this.updateHotbar();
        });
        
        window.addEventListener('resize', () => {
            if (this.renderer) this.renderer.resize();
        });
        
        // Autosave при сворачивании вкладки
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && this.world) {
                this.saveWorld();
            }
        });
    }

    showScreen(id) {
        document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
        document.getElementById('hud').classList.add('hidden');
        if (id) document.getElementById(id).classList.remove('hidden');
    }

    hideScreens() {
        document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
        document.getElementById('hud').classList.remove('hidden');
    }

    async loadWorldList() {
        const list = document.getElementById('world-list');
        list.innerHTML = '';
        
        try {
            const worlds = await saveManager.getWorlds();
            if (worlds.length === 0) {
                list.innerHTML = '<div class="world-item"><div class="world-name">Миров пока нет</div><div class="world-info">Создайте первый мир</div></div>';
                return;
            }
            
            for (const world of worlds) {
                const item = document.createElement('div');
                item.className = 'world-item';
                const date = new Date(world.lastPlayed).toLocaleString('ru');
                item.innerHTML = `
                    <div class="world-name">${world.name}</div>
                    <div class="world-info">Seed: ${world.seed} | Последняя игра: ${date}</div>
                `;
                item.addEventListener('click', () => this.loadWorld(world.id));
                list.appendChild(item);
            }
        } catch (e) {
            list.innerHTML = '<div class="world-item"><div class="world-name">Ошибка загрузки</div></div>';
        }
    }

    async createWorld() {
        const name = document.getElementById('world-name').value || 'Новый мир';
        const seedInput = document.getElementById('world-seed').value;
        const seed = seedInput ? parseInt(seedInput) : randomSeed();
        
        this.showScreen('loading-screen');
        document.getElementById('loading-text').textContent = 'Создание мира...';
        
        try {
            const worldData = await saveManager.createWorld(name, seed);
            this.currentWorldData = worldData;
            setTimeout(() => this.startWorld(worldData), 100);
        } catch (e) {
            console.error('Ошибка создания мира:', e);
            document.getElementById('loading-text').textContent = 'Ошибка: ' + e.message;
        }
    }

    async loadWorld(worldId) {
        this.showScreen('loading-screen');
        document.getElementById('loading-text').textContent = 'Загрузка мира...';
        
        try {
            const worldData = await saveManager.getWorld(worldId);
            if (!worldData) throw new Error('Мир не найден');
            this.currentWorldData = worldData;
            setTimeout(() => this.startWorld(worldData, true), 100);
        } catch (e) {
            console.error('Ошибка загрузки мира:', e);
            document.getElementById('loading-text').textContent = 'Ошибка: ' + e.message;
        }
    }

    async startWorld(worldData, loadSaved = false) {
        console.log(`Загрузка мира "${worldData.name}" с seed ${worldData.seed}`);
        
        this.world = new World(worldData.seed, worldData.dimension || 0);
        this.world.time = worldData.time || 0;
        this.world.dayTime = worldData.dayTime || 6000;
        this.player = new Player(this.world);
        this.itemManager = new ItemEntityManager(this.world);
        this.mobManager = new MobManager(this.world);
        
        // Загрузка сохранённого состояния
        if (loadSaved && worldData.player) {
            const p = worldData.player;
            this.player.position = p.position || [0.5, 80, 0.5];
            this.player.prevPosition = [...this.player.position];
            this.player.health = p.health ?? this.player.maxHealth;
            this.player.hunger = p.hunger ?? CONFIG.player.maxHunger;
            this.player.air = p.air ?? CONFIG.player.maxAir;
            this.player.experience = p.experience || 0;
            this.player.level = p.level || 0;
            this.player.gameMode = p.gameMode || 'survival';
            if (p.inventory) {
                const { Inventory } = await import('./items/inventory.js');
                this.player.inventory = Inventory.deserialize(p.inventory);
                this.player.selectedSlot = this.player.inventory.selectedHotbar;
            }
        } else {
            // Новый мир — спавн на поверхности
            const spawnX = 0, spawnZ = 0;
            this.world.getOrGenerateChunk(0, 0); // без чанка высота равна нулю
            const spawnY = this.world.getHeight(spawnX, spawnZ) + 2;
            this.player.position = [spawnX + 0.5, Math.max(spawnY, CONFIG.world.seaLevel + 2), spawnZ + 0.5];
            this.player.prevPosition = [...this.player.position];
            
            // Стартовый инвентарь
            this.player.inventory.addItem('oak_planks', 10);
        }
        
        this.renderer = new Renderer(this.canvas, this.world);
        
        // Загрузка сохранённых чанков
        if (loadSaved) {
            try {
                const chunks = await saveManager.getWorldChunks(worldData.id, this.world.dimension);
                for (const chunkData of chunks) {
                    const { Chunk } = await import('./world/chunk.js');
                    const chunk = new Chunk(chunkData.cx, chunkData.cz, chunkData.dimension);
                    chunk.blocks = new Uint8Array(chunkData.blocks);
                    chunk.loaded = true;
                    chunk.edited = true;
                    chunk.rebuildHeightMap();
                    this.world.chunks.set(`${chunkData.dimension},${chunkData.cx},${chunkData.cz}`, chunk);
                }
                console.log(`Загружено ${chunks.length} сохранённых чанков`);
            } catch (e) {
                console.warn('Не удалось загрузить чанки:', e);
            }
        }
        
        // События мира
        this.world.on('chunkLoaded', (chunk) => {
            this.renderer.updateChunkMesh(chunk);
        });
        this.world.on('chunkUnloaded', ({ cx, cz }) => {
            this.renderer.removeChunkMesh(cx, cz);
        });
        this.world.on('blockChanged', (x, y, z) => {
            const cx = blockToChunk(x);
            const cz = blockToChunk(z);
            const chunk = this.world.getChunk(cx, cz);
            if (chunk) this.renderer.updateChunkMesh(chunk);
            // Блок на границе открывает грань в соседнем чанке
            for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
                const ncx = blockToChunk(x + dx);
                const ncz = blockToChunk(z + dz);
                if (ncx === cx && ncz === cz) continue;
                const neighbor = this.world.getChunk(ncx, ncz);
                if (neighbor) this.renderer.updateChunkMesh(neighbor);
            }
        });
        
        this.itemManager.on('pickup', (item) => {
            console.log(`Подобрано: ${item.itemId} x${item.count}`);
            this.updateHotbar();
        });
        
        // Меши для чанков, появившихся до подписки на события
        for (const chunk of this.world.chunks.values()) this.renderer.updateChunkMesh(chunk);
        this.loadInitialChunks();
        
        this.loop = new GameLoop(
            (dt) => this.update(dt),
            (alpha, deltaTime) => this.render(alpha, deltaTime)
        );
        
        this.hideScreens();
        this.initHotbar();
        this.updateHotbar();
        this.initInventoryUI();
        
        this.loop.start();
        this.canvas.requestPointerLock();
        
        console.log('Мир запущен!');
    }

    loadInitialChunks() {
        const centerCx = blockToChunk(this.player.position[0]);
        const centerCz = blockToChunk(this.player.position[2]);
        const loadDist = 3;
        
        for (let dx = -loadDist; dx <= loadDist; dx++) {
            for (let dz = -loadDist; dz <= loadDist; dz++) {
                const cx = centerCx + dx;
                const cz = centerCz + dz;
                if (!this.world.getChunk(cx, cz)) {
                    this.world.getOrGenerateChunk(cx, cz);
                }
            }
        }
    }

    update(dt) {
        if (!this.world || !this.player) return;
        
        this.world.tick(dt);
        
        this.player.input = {
            forward: (this.keys['KeyW'] ? 1 : 0) - (this.keys['KeyS'] ? 1 : 0),
            right: (this.keys['KeyD'] ? 1 : 0) - (this.keys['KeyA'] ? 1 : 0),
            jump: this.keys['Space'],
            sneak: this.keys['ShiftLeft'],
            sprint: this.keys['ControlLeft'],
        };
        
        if (this.player.gameMode === 'creative' && this.keys['Space'] && !this._spacePressed) {
            if (this._lastSpaceTime && performance.now() - this._lastSpaceTime < 300) {
                this.player.flying = !this.player.flying;
            }
            this._lastSpaceTime = performance.now();
        }
        this._spacePressed = this.keys['Space'];
        
        this.player.tick(dt);
        this.player.targetBlock = this.player.raycast(5);
        
        this.handleMouseActions(dt);
        
        // Обновление предметов в мире
        if (this.itemManager) {
            this.itemManager.tick(dt, this.player);
        }
        
        // Обновление мобов
        if (this.mobManager) {
            this.mobManager.tick(dt, this.player, this.itemManager);
        }
        
        const now = performance.now();
        if (now - this.lastChunkUpdate > this.chunkUpdateInterval) {
            this.lastChunkUpdate = now;
            this.updateChunksAroundPlayer();
        }
        
        // Autosave
        if (now - this.lastSaveTime > this.autosaveInterval) {
            this.lastSaveTime = now;
            this.saveWorld();
        }
        
        this.updateHUD();
    }

    handleMouseActions(dt) {
        if (!this.pointerLocked || !this.player.targetBlock) {
            this.breakingBlock = null;
            this.breakingProgress = 0;
            return;
        }
        
        const target = this.player.targetBlock;
        
        // ЛКМ — разрушение блока с прогрессом
        if (this.mouseDown.left) {
            const blockId = target.block.id;
            const props = getBlockProps(blockId);
            
            if (props.hardness < 0) {
                // Не разрушаемый блок
                return;
            }
            
            // Проверка, тот ли это блок
            if (!this.breakingBlock || 
                this.breakingBlock.x !== target.block.x ||
                this.breakingBlock.y !== target.block.y ||
                this.breakingBlock.z !== target.block.z) {
                this.breakingBlock = { ...target.block };
                this.breakingProgress = 0;
            }
            
            // Скорость разрушения зависит от инструмента
            const heldItem = this.player.inventory.getSelectedItem();
            let breakSpeed = 1.0;
            if (!heldItem.isEmpty()) {
                const item = getItem(heldItem.itemId);
                if (item?.type === 'tool' && item.tool === props.tool) {
                    breakSpeed = 1 + item.tier * 0.5;
                } else if (item?.type === 'weapon') {
                    breakSpeed = 0.5;
                }
            }
            
            // Базовое время разрушения
            const baseTime = props.hardness * 500; // мс
            this.breakingProgress += dt * breakSpeed;
            
            if (this.breakingProgress >= baseTime) {
                this.breakBlock(target.block);
                this.breakingBlock = null;
                this.breakingProgress = 0;
            }
        } else {
            this.breakingBlock = null;
            this.breakingProgress = 0;
        }
        
        // ПКМ — установка блока
        if (this.mouseDown.right && !this._rightClicked) {
            this._rightClicked = true;
            this.placeBlock(target);
        }
        if (!this.mouseDown.right) this._rightClicked = false;
    }

    breakBlock(block) {
        const blockId = block.id;
        if (blockId === BLOCKS.BEDROCK) return;
        
        // Получаем добычу
        const drops = getBlockDrops(blockId);
        
        // Устанавливаем воздух
        this.world.setBlock(block.x, block.y, block.z, BLOCKS.AIR);
        
        // Спавним предметы
        for (const drop of drops) {
            if (drop.chance !== undefined && Math.random() > drop.chance) continue;
            
            let count = drop.count;
            if (drop.countRandom) {
                count = 1 + Math.floor(Math.random() * 2);
            }
            
            this.itemManager.spawn(
                drop.id,
                count,
                block.x + 0.5,
                block.y + 0.5,
                block.z + 0.5
            );
        }
        
        // Начисление опыта (заглушка)
        if (blockId !== BLOCKS.STONE && blockId !== BLOCKS.DIRT && blockId !== BLOCKS.GRASS) {
            this.player.experience += 1;
            const needed = this.player.level * 10 + 5;
            if (this.player.experience >= needed) {
                this.player.experience = 0;
                this.player.level++;
            }
        }
    }

    placeBlock(target) {
        const heldItem = this.player.inventory.getSelectedItem();
        if (heldItem.isEmpty()) return;
        
        const item = getItem(heldItem.itemId);
        if (!item || item.type !== 'block') return;
        
        const nx = target.block.x + target.normal[0];
        const ny = target.block.y + target.normal[1];
        const nz = target.block.z + target.normal[2];
        
        // Проверка что там воздух или заменяемая жидкость
        const existing = this.world.getBlock(nx, ny, nz);
        if (existing !== BLOCKS.AIR && existing !== BLOCKS.WATER) return;
        
        // Проверка что не внутри игрока
        const playerBox = this.player.getBoundingBox();
        if (nx + 1 > playerBox.minX && nx < playerBox.maxX &&
            ny + 1 > playerBox.minY && ny < playerBox.maxY &&
            nz + 1 > playerBox.minZ && nz < playerBox.maxZ) {
            return;
        }
        
        this.world.setBlock(nx, ny, nz, item.blockId);
        
        // Уменьшаем количество в инвентаре (кроме творческого режима)
        if (this.player.gameMode !== 'creative') {
            heldItem.remove(1);
            this.updateHotbar();
        }
    }

    updateChunksAroundPlayer() {
        const centerCx = blockToChunk(this.player.position[0]);
        const centerCz = blockToChunk(this.player.position[2]);
        const renderDist = CONFIG.world.renderDistance;
        
        if (!this.chunkOffsets) {
            this.chunkOffsets = [];
            for (let dx = -renderDist; dx <= renderDist; dx++) {
                for (let dz = -renderDist; dz <= renderDist; dz++) {
                    const dist = Math.hypot(dx, dz);
                    if (dist <= renderDist) this.chunkOffsets.push([dx, dz, dist]);
                }
            }
            this.chunkOffsets.sort((a, b) => a[2] - b[2]);
        }
        
        // Ближние чанки первыми, не дольше нескольких миллисекунд за тик
        const deadline = performance.now() + 6;
        for (const [dx, dz] of this.chunkOffsets) {
            const cx = centerCx + dx;
            const cz = centerCz + dz;
            if (this.world.getChunk(cx, cz)) continue;
            this.world.getOrGenerateChunk(cx, cz);
            if (performance.now() > deadline) break;
        }
        
        this.world.unloadDistantChunks(centerCx, centerCz, renderDist);
    }

    render(alpha, deltaTime) {
        if (!this.renderer || !this.player) return;
        
        const pos = this.player.getInterpolatedPosition(alpha);
        const eyePos = [pos[0], pos[1] + CONFIG.player.eyeHeight, pos[2]];
        this.renderer.setCamera(eyePos, this.player.yaw, this.player.pitch);
        this.renderer.render(alpha, deltaTime);
    }

    initHotbar() {
        const hotbar = document.getElementById('hotbar');
        hotbar.innerHTML = '';
        for (let i = 0; i < 9; i++) {
            const slot = document.createElement('div');
            slot.className = 'hotbar-slot';
            slot.dataset.slot = i;
            hotbar.appendChild(slot);
        }
    }

    updateHotbar() {
        const slots = document.querySelectorAll('.hotbar-slot');
        slots.forEach((slot, i) => {
            slot.classList.toggle('selected', i === this.player.selectedSlot);
            const invSlot = this.player.inventory.slots[i];
            slot.innerHTML = '';
            if (!invSlot.isEmpty()) {
                const item = getItem(invSlot.itemId);
                slot.textContent = item ? item.name.charAt(0) : '?';
                if (invSlot.count > 1) {
                    const countEl = document.createElement('span');
                    countEl.className = 'slot-count';
                    countEl.textContent = invSlot.count;
                    slot.appendChild(countEl);
                }
            }
        });
    }

    initInventoryUI() {
        const grid = document.getElementById('inventory-grid');
        grid.innerHTML = '';
        for (let i = 0; i < 36; i++) {
            const slot = document.createElement('div');
            slot.className = 'inv-slot';
            slot.dataset.index = i;
            grid.appendChild(slot);
        }
        this.updateInventoryUI();
    }

    updateInventoryUI() {
        const grid = document.getElementById('inventory-grid');
        const slots = grid.querySelectorAll('.inv-slot');
        slots.forEach((slotEl, i) => {
            const invSlot = this.player.inventory.slots[i];
            slotEl.innerHTML = '';
            if (!invSlot.isEmpty()) {
                const item = getItem(invSlot.itemId);
                slotEl.textContent = item ? item.name.charAt(0) : '?';
                if (invSlot.count > 1) {
                    const countEl = document.createElement('span');
                    countEl.className = 'slot-count';
                    countEl.textContent = invSlot.count;
                    slotEl.appendChild(countEl);
                }
            }
        });
    }

    updateHUD() {
        const healthFill = document.querySelector('#health-bar .bar-fill');
        if (healthFill) {
            healthFill.style.setProperty('--fill', `${(this.player.health / this.player.maxHealth) * 100}%`);
        }
        
        const hungerFill = document.querySelector('#hunger-bar .bar-fill');
        if (hungerFill) {
            hungerFill.style.setProperty('--fill', `${(this.player.hunger / CONFIG.player.maxHunger) * 100}%`);
        }
        
        const airBar = document.getElementById('air-bar');
        if (this.player.inWater) {
            airBar.classList.remove('hidden');
            const airFill = airBar.querySelector('.bar-fill');
            airFill.style.setProperty('--fill', `${(this.player.air / CONFIG.player.maxAir) * 100}%`);
        } else {
            airBar.classList.add('hidden');
        }
        
        const debug = document.getElementById('debug-info');
        if (!debug.classList.contains('hidden')) {
            const fps = this.loop?.getFPS() || 0;
            const pos = this.player.position;
            const cx = blockToChunk(pos[0]);
            const cz = blockToChunk(pos[2]);
            debug.textContent =
                `Aether Voxels\n` +
                `FPS: ${fps}\n` +
                `XYZ: ${pos[0].toFixed(2)} / ${pos[1].toFixed(2)} / ${pos[2].toFixed(2)}\n` +
                `Chunk: ${cx}, ${cz}\n` +
                `Loaded: ${this.world.chunks.size}\n` +
                `Items: ${this.itemManager?.entities.length || 0}\n` +
                `Mobs: ${this.mobManager?.mobs.length || 0}\n` +
                `Health: ${this.player.health.toFixed(1)}/${this.player.maxHealth}\n` +
                `Hunger: ${this.player.hunger}\n` +
                `Level: ${this.player.level} (${this.player.experience} XP)\n` +
                `Time: ${(this.world.dayTime / 1000).toFixed(0)}s`;
        }
    }

    pause() {
        if (this.loop) this.loop.stop();
        this.showScreen('pause-menu');
        if (document.pointerLockElement) document.exitPointerLock();
        this.saveWorld();
    }

    resume() {
        this.hideScreens();
        if (this.loop) this.loop.start();
        this.canvas.requestPointerLock();
    }

    async saveWorld() {
        if (!this.world || !this.currentWorldData) return;
        
        try {
            // Сохраняем данные мира
            await saveManager.updateWorld(this.currentWorldData.id, {
                time: this.world.time,
                dayTime: this.world.dayTime,
                player: {
                    position: this.player.position,
                    health: this.player.health,
                    hunger: this.player.hunger,
                    air: this.player.air,
                    experience: this.player.experience,
                    level: this.player.level,
                    gameMode: this.player.gameMode,
                    inventory: this.player.inventory.serialize(),
                },
            });
            
            // Сохраняем изменённые чанки
            for (const [key, chunk] of this.world.chunks) {
                if (chunk.modified) {
                    await saveManager.saveChunk(this.currentWorldData.id, {
                        dimension: chunk.dimension,
                        cx: chunk.cx,
                        cz: chunk.cz,
                        blocks: chunk.blocks,
                        modified: true,
                    });
                    chunk.modified = false; // сброс флага
                }
            }
            
            console.log('Мир сохранён');
        } catch (e) {
            console.error('Ошибка сохранения:', e);
        }
    }

    async saveAndQuit() {
        await this.saveWorld();
        if (this.loop) this.loop.stop();
        this.showScreen('main-menu');
    }

    toggleInventory() {
        const inv = document.getElementById('inventory-screen');
        if (inv.classList.contains('hidden')) {
            inv.classList.remove('hidden');
            this.updateInventoryUI();
            if (document.pointerLockElement) document.exitPointerLock();
            if (this.loop) this.loop.stop();
        } else {
            this.closeInventory();
        }
    }

    closeInventory() {
        document.getElementById('inventory-screen').classList.add('hidden');
        if (this.loop) this.loop.start();
        this.canvas.requestPointerLock();
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new Game();
});
