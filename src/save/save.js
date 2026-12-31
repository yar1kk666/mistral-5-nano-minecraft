// Система сохранений через IndexedDB

const DB_NAME = 'AetherVoxels';
const DB_VERSION = 1;
const STORE_WORLDS = 'worlds';
const STORE_CHUNKS = 'chunks';

export class SaveManager {
    constructor() {
        this.db = null;
        this.initialized = false;
    }

    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);
            
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                this.initialized = true;
                resolve();
            };
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                if (!db.objectStoreNames.contains(STORE_WORLDS)) {
                    const worldStore = db.createObjectStore(STORE_WORLDS, { keyPath: 'id' });
                    worldStore.createIndex('name', 'name', { unique: false });
                    worldStore.createIndex('lastPlayed', 'lastPlayed', { unique: false });
                }
                
                if (!db.objectStoreNames.contains(STORE_CHUNKS)) {
                    const chunkStore = db.createObjectStore(STORE_CHUNKS, { keyPath: ['worldId', 'dimension', 'cx', 'cz'] });
                    chunkStore.createIndex('worldId', 'worldId', { unique: false });
                }
            };
        });
    }

    async createWorld(name, seed) {
        if (!this.initialized) await this.init();
        
        const world = {
            id: `world_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            name,
            seed,
            createdAt: Date.now(),
            lastPlayed: Date.now(),
            version: 1,
            player: null,
            time: 0,
            dayTime: 6000, // утро
            dimension: 0,
        };
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_WORLDS], 'readwrite');
            const store = transaction.objectStore(STORE_WORLDS);
            const request = store.add(world);
            request.onsuccess = () => resolve(world);
            request.onerror = () => reject(request.error);
        });
    }

    async getWorlds() {
        if (!this.initialized) await this.init();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_WORLDS], 'readonly');
            const store = transaction.objectStore(STORE_WORLDS);
            const request = store.getAll();
            request.onsuccess = () => {
                const worlds = request.result.sort((a, b) => b.lastPlayed - a.lastPlayed);
                resolve(worlds);
            };
            request.onerror = () => reject(request.error);
        });
    }

    async getWorld(id) {
        if (!this.initialized) await this.init();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_WORLDS], 'readonly');
            const store = transaction.objectStore(STORE_WORLDS);
            const request = store.get(id);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async updateWorld(id, updates) {
        if (!this.initialized) await this.init();
        
        const world = await this.getWorld(id);
        if (!world) throw new Error('World not found');
        
        Object.assign(world, updates, { lastPlayed: Date.now() });
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_WORLDS], 'readwrite');
            const store = transaction.objectStore(STORE_WORLDS);
            const request = store.put(world);
            request.onsuccess = () => resolve(world);
            request.onerror = () => reject(request.error);
        });
    }

    async deleteWorld(id) {
        if (!this.initialized) await this.init();
        
        // Удаляем чанки мира
        await this.clearWorldChunks(id);
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_WORLDS], 'readwrite');
            const store = transaction.objectStore(STORE_WORLDS);
            const request = store.delete(id);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    // Чанки
    async saveChunk(worldId, chunkData) {
        if (!this.initialized) await this.init();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_CHUNKS], 'readwrite');
            const store = transaction.objectStore(STORE_CHUNKS);
            const data = {
                worldId,
                dimension: chunkData.dimension,
                cx: chunkData.cx,
                cz: chunkData.cz,
                blocks: chunkData.blocks,
                modified: chunkData.modified,
                savedAt: Date.now(),
            };
            const request = store.put(data);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    async loadChunk(worldId, dimension, cx, cz) {
        if (!this.initialized) await this.init();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_CHUNKS], 'readonly');
            const store = transaction.objectStore(STORE_CHUNKS);
            const request = store.get([worldId, dimension, cx, cz]);
            request.onsuccess = () => resolve(request.result || null);
            request.onerror = () => reject(request.error);
        });
    }

    async getWorldChunks(worldId, dimension = null) {
        if (!this.initialized) await this.init();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_CHUNKS], 'readonly');
            const store = transaction.objectStore(STORE_CHUNKS);
            const index = store.index('worldId');
            const request = index.getAll(worldId);
            request.onsuccess = () => {
                let chunks = request.result;
                if (dimension !== null) {
                    chunks = chunks.filter(c => c.dimension === dimension);
                }
                resolve(chunks);
            };
            request.onerror = () => reject(request.error);
        });
    }

    async clearWorldChunks(worldId) {
        if (!this.initialized) await this.init();
        
        const chunks = await this.getWorldChunks(worldId);
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_CHUNKS], 'readwrite');
            const store = transaction.objectStore(STORE_CHUNKS);
            let remaining = chunks.length;
            if (remaining === 0) { resolve(); return; }
            
            for (const chunk of chunks) {
                const request = store.delete([chunk.worldId, chunk.dimension, chunk.cx, chunk.cz]);
                request.onsuccess = () => {
                    remaining--;
                    if (remaining === 0) resolve();
                };
                request.onerror = () => reject(request.error);
            }
        });
    }

    // Экспорт/импорт мира
    async exportWorld(worldId) {
        const world = await this.getWorld(worldId);
        if (!world) throw new Error('World not found');
        const chunks = await this.getWorldChunks(worldId);
        
        return {
            format: 'aether-voxels-world',
            version: 1,
            world,
            chunks: chunks.map(c => ({
                dimension: c.dimension,
                cx: c.cx,
                cz: c.cz,
                blocks: Array.from(c.blocks),
                modified: c.modified,
            })),
            exportedAt: Date.now(),
        };
    }

    async importWorld(data) {
        if (data.format !== 'aether-voxels-world') {
            throw new Error('Invalid world format');
        }
        
        // Создаём новый world с новым id
        const newWorld = {
            ...data.world,
            id: `world_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            importedAt: Date.now(),
        };
        
        await this.createWorldFromData(newWorld);
        
        // Импортируем чанки
        for (const chunk of data.chunks) {
            await this.saveChunk(newWorld.id, {
                dimension: chunk.dimension,
                cx: chunk.cx,
                cz: chunk.cz,
                blocks: new Uint8Array(chunk.blocks),
                modified: chunk.modified,
            });
        }
        
        return newWorld;
    }

    async createWorldFromData(worldData) {
        if (!this.initialized) await this.init();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_WORLDS], 'readwrite');
            const store = transaction.objectStore(STORE_WORLDS);
            const request = store.add(worldData);
            request.onsuccess = () => resolve(worldData);
            request.onerror = () => reject(request.error);
        });
    }
}

// Глобальный экземпляр
export const saveManager = new SaveManager();
