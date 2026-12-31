// Шум Перлина для генерации террейна
// Детерминированный, зависит только от seed

export class PerlinNoise {
    constructor(seed) {
        this.seed = seed;
        this.permutation = this.buildPermutation(seed);
    }

    buildPermutation(seed) {
        // Детерминированная перестановка на основе seed
        const p = new Uint8Array(256);
        for (let i = 0; i < 256; i++) p[i] = i;

        // Simple LCG for deterministic shuffle
        let state = seed >>> 0;
        const random = () => {
            state = (state * 1103515245 + 12345) & 0x7fffffff;
            return state / 0x7fffffff;
        };

        for (let i = 255; i > 0; i--) {
            const j = Math.floor(random() * (i + 1));
            [p[i], p[j]] = [p[j], p[i]];
        }

        // Duplicate for wrapping
        const perm = new Uint8Array(512);
        for (let i = 0; i < 512; i++) {
            perm[i] = p[i & 255];
        }
        return perm;
    }

    fade(t) {
        return t * t * t * (t * (t * 6 - 15) + 10);
    }

    lerp(t, a, b) {
        return a + t * (b - a);
    }

    grad(hash, x, y, z) {
        const h = hash & 15;
        const u = h < 8 ? x : y;
        const v = h < 4 ? y : (h === 12 || h === 14 ? x : z);
        return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
    }

    noise3D(x, y, z) {
        const X = Math.floor(x) & 255;
        const Y = Math.floor(y) & 255;
        const Z = Math.floor(z) & 255;

        x -= Math.floor(x);
        y -= Math.floor(y);
        z -= Math.floor(z);

        const u = this.fade(x);
        const v = this.fade(y);
        const w = this.fade(z);

        const p = this.permutation;
        const A = p[X] + Y;
        const AA = p[A] + Z;
        const AB = p[A + 1] + Z;
        const B = p[X + 1] + Y;
        const BA = p[B] + Z;
        const BB = p[B + 1] + Z;

        return this.lerp(w,
            this.lerp(v,
                this.lerp(u, this.grad(p[AA], x, y, z), this.grad(p[BA], x - 1, y, z)),
                this.lerp(u, this.grad(p[AB], x, y - 1, z), this.grad(p[BB], x - 1, y - 1, z))
            ),
            this.lerp(v,
                this.lerp(u, this.grad(p[AA + 1], x, y, z - 1), this.grad(p[BA + 1], x - 1, y, z - 1)),
                this.lerp(u, this.grad(p[AB + 1], x, y - 1, z - 1), this.grad(p[BB + 1], x - 1, y - 1, z - 1))
            )
        );
    }

    noise2D(x, y) {
        return this.noise3D(x, y, 0.5);
    }

    // Fractal Brownian Motion
    fbm2D(x, y, octaves = 4, lacunarity = 2.0, gain = 0.5) {
        let amplitude = 1.0;
        let frequency = 1.0;
        let sum = 0.0;
        let maxValue = 0.0;

        for (let i = 0; i < octaves; i++) {
            sum += amplitude * this.noise2D(x * frequency, y * frequency);
            maxValue += amplitude;
            amplitude *= gain;
            frequency *= lacunarity;
        }

        return sum / maxValue;
    }

    fbm3D(x, y, z, octaves = 4, lacunarity = 2.0, gain = 0.5) {
        let amplitude = 1.0;
        let frequency = 1.0;
        let sum = 0.0;
        let maxValue = 0.0;

        for (let i = 0; i < octaves; i++) {
            sum += amplitude * this.noise3D(x * frequency, y * frequency, z * frequency);
            maxValue += amplitude;
            amplitude *= gain;
            frequency *= lacunarity;
        }

        return sum / maxValue;
    }
}

// Ridged noise для гор
export class RidgedNoise extends PerlinNoise {
    ridged2D(x, y, octaves = 4) {
        let amplitude = 1.0;
        let frequency = 1.0;
        let sum = 0.0;
        let maxValue = 0.0;

        for (let i = 0; i < octaves; i++) {
            const n = 1.0 - Math.abs(this.noise2D(x * frequency, y * frequency));
            sum += amplitude * n * n;
            maxValue += amplitude;
            amplitude *= 0.5;
            frequency *= 2.0;
        }

        return sum / maxValue;
    }
}
