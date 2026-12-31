// Игровой цикл с фиксированным шагом
import { CONFIG } from './config.js';

export class GameLoop {
    constructor(update, render) {
        this.update = update;
        this.render = render;
        this.running = false;
        this.accumulator = 0;
        this.lastTime = 0;
        this.tickDuration = 1000 / CONFIG.loop.ticksPerSecond;
        this.frameCount = 0;
        this.fps = 0;
        this.fpsTime = 0;
        this.rafId = null;
    }

    start() {
        if (this.running) return;
        this.running = true;
        this.lastTime = performance.now();
        this.rafId = requestAnimationFrame(this.frame.bind(this));
    }

    stop() {
        this.running = false;
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }

    frame(currentTime) {
        if (!this.running) return;

        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        // Обновление FPS
        this.frameCount++;
        this.fpsTime += deltaTime;
        if (this.fpsTime >= 1000) {
            this.fps = Math.round((this.frameCount * 1000) / this.fpsTime);
            this.frameCount = 0;
            this.fpsTime = 0;
        }

        // Фиксированный шаг
        this.accumulator += deltaTime;
        let ticks = 0;
        while (this.accumulator >= this.tickDuration && ticks < CONFIG.loop.maxTicksPerFrame) {
            this.update(this.tickDuration);
            this.accumulator -= this.tickDuration;
            ticks++;
        }

        // Если накопилось слишком много — сбрасываем (защита от спирали смерти)
        if (this.accumulator > this.tickDuration * CONFIG.loop.maxTicksPerFrame) {
            this.accumulator = 0;
        }

        // Интерполяция для рендера
        const alpha = this.accumulator / this.tickDuration;
        this.render(alpha, deltaTime);

        this.rafId = requestAnimationFrame(this.frame.bind(this));
    }

    getFPS() {
        return this.fps;
    }
}
