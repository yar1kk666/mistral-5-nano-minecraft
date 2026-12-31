// Система инвентаря
import { getItem, getMaxStack } from './items.js';

export const INVENTORY_SIZE = 36; // 4 ряда по 9
export const HOTBAR_SIZE = 9;
export const ARMOR_SLOTS = ['head', 'chest', 'legs', 'feet'];

export class InventorySlot {
    constructor(itemId = null, count = 0) {
        this.itemId = itemId;
        this.count = count;
    }

    isEmpty() {
        return this.itemId === null || this.count <= 0;
    }

    clear() {
        this.itemId = null;
        this.count = 0;
    }

    set(itemId, count) {
        this.itemId = itemId;
        this.count = count;
    }

    canAdd(itemId, count = 1) {
        if (this.isEmpty()) {
            return count <= getMaxStack(itemId);
        }
        if (this.itemId !== itemId) return false;
        return this.count + count <= getMaxStack(itemId);
    }

    add(itemId, count = 1) {
        if (this.isEmpty()) {
            this.itemId = itemId;
            this.count = Math.min(count, getMaxStack(itemId));
            return count - this.count; // остаток
        }
        if (this.itemId !== itemId) return count;
        const maxStack = getMaxStack(itemId);
        const canAdd = Math.min(count, maxStack - this.count);
        this.count += canAdd;
        return count - canAdd;
    }

    remove(count = 1) {
        if (this.isEmpty()) return 0;
        const removed = Math.min(count, this.count);
        this.count -= removed;
        if (this.count <= 0) this.clear();
        return removed;
    }

    serialize() {
        return { itemId: this.itemId, count: this.count };
    }

    static deserialize(data) {
        const slot = new InventorySlot();
        if (data) {
            slot.itemId = data.itemId;
            slot.count = data.count;
        }
        return slot;
    }
}

export class Inventory {
    constructor() {
        this.slots = [];
        for (let i = 0; i < INVENTORY_SIZE; i++) {
            this.slots.push(new InventorySlot());
        }
        this.armor = {
            head: new InventorySlot(),
            chest: new InventorySlot(),
            legs: new InventorySlot(),
            feet: new InventorySlot(),
        };
        this.offhand = new InventorySlot();
        this.selectedHotbar = 0;
    }

    // Получение слота горячей панели
    getHotbarSlot(index) {
        return this.slots[index];
    }

    getSelectedItem() {
        return this.slots[this.selectedHotbar];
    }

    setSelected(index) {
        if (index >= 0 && index < HOTBAR_SIZE) {
            this.selectedHotbar = index;
        }
    }

    // Добавление предмета (возвращает остаток)
    addItem(itemId, count = 1) {
        const maxStack = getMaxStack(itemId);
        let remaining = count;
        
        // Сначала заполняем существующие стеки
        for (let i = 0; i < this.slots.length && remaining > 0; i++) {
            const slot = this.slots[i];
            if (!slot.isEmpty() && slot.itemId === itemId && slot.count < maxStack) {
                remaining = slot.add(itemId, remaining);
            }
        }
        
        // Затем пустые слоты
        for (let i = 0; i < this.slots.length && remaining > 0; i++) {
            const slot = this.slots[i];
            if (slot.isEmpty()) {
                remaining = slot.add(itemId, remaining);
            }
        }
        
        return remaining; // 0 если всё поместилось
    }

    // Удаление предмета
    removeItem(itemId, count = 1) {
        let remaining = count;
        for (let i = 0; i < this.slots.length && remaining > 0; i++) {
            const slot = this.slots[i];
            if (!slot.isEmpty() && slot.itemId === itemId) {
                const removed = slot.remove(remaining);
                remaining -= removed;
            }
        }
        return remaining === 0;
    }

    // Подсчёт количества предмета
    countItem(itemId) {
        let total = 0;
        for (const slot of this.slots) {
            if (!slot.isEmpty() && slot.itemId === itemId) {
                total += slot.count;
            }
        }
        return total;
    }

    // Есть ли предмет
    hasItem(itemId, count = 1) {
        return this.countItem(itemId) >= count;
    }

    // Перемещение предмета между слотами
    moveItem(fromIndex, toIndex) {
        if (fromIndex === toIndex) return true;
        if (fromIndex < 0 || fromIndex >= this.slots.length) return false;
        if (toIndex < 0 || toIndex >= this.slots.length) return false;
        
        const from = this.slots[fromIndex];
        const to = this.slots[toIndex];
        
        if (from.isEmpty()) return false;
        
        if (to.isEmpty()) {
            to.set(from.itemId, from.count);
            from.clear();
            return true;
        }
        
        if (to.itemId === from.itemId) {
            const maxStack = getMaxStack(from.itemId);
            const canMove = Math.min(from.count, maxStack - to.count);
            to.count += canMove;
            from.count -= canMove;
            if (from.count <= 0) from.clear();
            return true;
        }
        
        // Обмен(slot-to-slot)
        const tempItem = to.itemId;
        const tempCount = to.count;
        to.set(from.itemId, from.count);
        from.set(tempItem, tempCount);
        return true;
    }

    // Разделение стека
    splitStack(fromIndex, toIndex) {
        if (fromIndex === toIndex) return false;
        const from = this.slots[fromIndex];
        const to = this.slots[toIndex];
        if (from.isEmpty() || from.count < 2) return false;
        
        if (!to.isEmpty() && to.itemId !== from.itemId) return false;
        
        const half = Math.floor(from.count / 2);
        if (to.isEmpty()) {
            to.set(from.itemId, half);
        } else {
            to.count += half;
        }
        from.count -= half;
        return true;
    }

    // Быстрая перемотка (shift+click)
    quickMove(index) {
        const slot = this.slots[index];
        if (slot.isEmpty()) return false;
        
        // Попытка сложить в существующие стеки того же предмета
        const maxStack = getMaxStack(slot.itemId);
        for (let i = 0; i < this.slots.length; i++) {
            if (i === index) continue;
            const target = this.slots[i];
            if (!target.isEmpty() && target.itemId === slot.itemId && target.count < maxStack) {
                const canAdd = maxStack - target.count;
                const toMove = Math.min(canAdd, slot.count);
                target.count += toMove;
                slot.count -= toMove;
                if (slot.count <= 0) {
                    slot.clear();
                    return true;
                }
            }
        }
        
        // Если не получилось — ищем пустой слот в другом ряду
        const currentRow = Math.floor(index / 9);
        for (let i = 0; i < this.slots.length; i++) {
            const row = Math.floor(i / 9);
            if (row === currentRow || i === index) continue;
            if (this.slots[i].isEmpty()) {
                this.slots[i].set(slot.itemId, slot.count);
                slot.clear();
                return true;
            }
        }
        
        return false;
    }

    // Установка брони
    equipArmor(itemId, slotName) {
        const item = getItem(itemId);
        if (!item || item.type !== 'armor' || item.armorSlot !== slotName) return false;
        
        const oldArmor = this.armor[slotName];
        if (!oldArmor.isEmpty()) {
            const remainder = this.addItem(oldArmor.itemId, oldArmor.count);
            if (remainder > 0) return false; // не хватает места
        }
        
        // Убираем новый предмет из инвентаря
        // (вызывающий код должен удалить его)
        this.armor[slotName].set(itemId, 1);
        return true;
    }

    // Расчёт защиты от брони
    getTotalDefense() {
        let total = 0;
        for (const slotName of ARMOR_SLOTS) {
            const slot = this.armor[slotName];
            if (!slot.isEmpty()) {
                const item = getItem(slot.itemId);
                total += item?.defense || 0;
            }
        }
        return total;
    }

    // Очистка
    clear() {
        this.slots.forEach(s => s.clear());
        ARMOR_SLOTS.forEach(s => this.armor[s].clear());
        this.offhand.clear();
    }

    // Сериализация
    serialize() {
        return {
            slots: this.slots.map(s => s.serialize()),
            armor: {
                head: this.armor.head.serialize(),
                chest: this.armor.chest.serialize(),
                legs: this.armor.legs.serialize(),
                feet: this.armor.feet.serialize(),
            },
            offhand: this.offhand.serialize(),
            selectedHotbar: this.selectedHotbar,
        };
    }

    static deserialize(data) {
        const inv = new Inventory();
        if (data.slots) {
            data.slots.forEach((slotData, i) => {
                if (i < inv.slots.length) {
                    inv.slots[i] = InventorySlot.deserialize(slotData);
                }
            });
        }
        if (data.armor) {
            ARMOR_SLOTS.forEach(name => {
                if (data.armor[name]) {
                    inv.armor[name] = InventorySlot.deserialize(data.armor[name]);
                }
            });
        }
        if (data.offhand) {
            inv.offhand = InventorySlot.deserialize(data.offhand);
        }
        inv.selectedHotbar = data.selectedHotbar || 0;
        return inv;
    }
}
