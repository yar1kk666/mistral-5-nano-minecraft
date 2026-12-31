// Главный WebGL2 рендерер
import { CONFIG, BLOCKS } from '../core/config.js';
import { createTextureAtlas } from './atlas.js';
import { buildChunkMesh } from './mesh.js';
import { VERTEX_SHADER, FRAGMENT_SHADER, SKY_VERTEX_SHADER, SKY_FRAGMENT_SHADER } from './shaders.js';
import { CHUNK_SIZE, CHUNK_HEIGHT } from '../world/chunk.js';

export class Renderer {
    constructor(canvas, world) {
        this.canvas = canvas;
        this.world = world;
        this.gl = canvas.getContext('webgl2', {
            antialias: true,
            alpha: false,
        });
        
        if (!this.gl) {
            throw new Error('WebGL2 not supported');
        }

        this.atlas = createTextureAtlas();
        this.chunkMeshes = new Map(); // key -> { vao, indexCount }
        this.camera = {
            position: [0, 80, 0],
            yaw: 0,
            pitch: 0,
            fov: CONFIG.graphics.fov,
            near: 0.1,
            far: CONFIG.world.renderDistance * CHUNK_SIZE,
        };

        this.initGL();
        this.resize();
    }

    initGL() {
        const gl = this.gl;

        // Компиляция шейдеров
        this.blockProgram = this.createProgram(VERTEX_SHADER, FRAGMENT_SHADER);
        this.skyProgram = this.createProgram(SKY_VERTEX_SHADER, SKY_FRAGMENT_SHADER);

        // Текстура атласа
        this.atlasTexture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, this.atlasTexture);
        gl.texImage2D(
            gl.TEXTURE_2D, 0, gl.RGBA,
            this.atlas.width, this.atlas.height, 0,
            gl.RGBA, gl.UNSIGNED_BYTE, this.atlas.data
        );
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

        // Включение глубины
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
        
        // Прозрачность
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

        // Очистка
        gl.clearColor(0.5, 0.7, 1.0, 1.0);

        // Skybox (большой куб)
        this.initSkybox();
    }

    createProgram(vsSource, fsSource) {
        const gl = this.gl;
        const vs = this.compileShader(gl.VERTEX_SHADER, vsSource);
        const fs = this.compileShader(gl.FRAGMENT_SHADER, fsSource);
        const program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            throw new Error('Program link failed: ' + gl.getProgramInfoLog(program));
        }
        return program;
    }

    compileShader(type, source) {
        const gl = this.gl;
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            throw new Error('Shader compile failed: ' + gl.getShaderInfoLog(shader));
        }
        return shader;
    }

    initSkybox() {
        const gl = this.gl;
        // Большой куб вокруг камеры
        const size = 50; // небо центрировано на камере и должно быть ближе far
        const vertices = new Float32Array([
            // Передняя грань
            -size, -size, size,  size, -size, size,  size, size, size,  -size, size, size,
            // Задняя грань
            size, -size, -size,  -size, -size, -size,  -size, size, -size,  size, size, -size,
            // Левая грань
            -size, -size, -size,  -size, -size, size,  -size, size, size,  -size, size, -size,
            // Правая грань
            size, -size, size,  size, -size, -size,  size, size, -size,  size, size, size,
            // Верхняя грань
            -size, size, size,  size, size, size,  size, size, -size,  -size, size, -size,
            // Нижняя грань
            -size, -size, -size,  size, -size, -size,  size, -size, size,  -size, -size, size,
        ]);
        const indices = new Uint16Array([
            0, 1, 2, 0, 2, 3,
            4, 5, 6, 4, 6, 7,
            8, 9, 10, 8, 10, 11,
            12, 13, 14, 12, 14, 15,
            16, 17, 18, 16, 18, 19,
            20, 21, 22, 20, 22, 23,
        ]);

        this.skyVAO = gl.createVertexArray();
        gl.bindVertexArray(this.skyVAO);
        
        const vbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
        
        const ibo = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
        
        gl.bindVertexArray(null);
    }

    resize() {
        const displayWidth = this.canvas.clientWidth;
        const displayHeight = this.canvas.clientHeight;
        if (this.canvas.width !== displayWidth || this.canvas.height !== displayHeight) {
            this.canvas.width = displayWidth;
            this.canvas.height = displayHeight;
            this.gl.viewport(0, 0, displayWidth, displayHeight);
        }
    }

    // Обновление меша чанка
    updateChunkMesh(chunk) {
        const gl = this.gl;
        const key = `${chunk.cx},${chunk.cz}`;
        
        // Удаление старого меша
        this.removeChunkMesh(chunk.cx, chunk.cz);
        
        if (chunk.isEmpty()) return;
        
        const meshData = buildChunkMesh(chunk, this.world, this.atlas);
        if (meshData.indexCount === 0) return;
        
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        
        // Positions
        const posBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, meshData.positions, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
        
        // UVs
        const uvBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, meshData.uvs, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
        
        // Lights
        const lightBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, lightBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, meshData.lights, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(2);
        gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 0, 0);
        
        // Block IDs
        const blockBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, blockBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, meshData.blockIds, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(3);
        gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 0, 0);
        
        // Indices
        const ibo = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, meshData.indices, gl.STATIC_DRAW);
        
        gl.bindVertexArray(null);
        
        this.chunkMeshes.set(key, {
            vao,
            buffers: [posBuffer, uvBuffer, lightBuffer, blockBuffer],
            ibo,
            indexCount: meshData.indexCount,
            cx: chunk.cx,
            cz: chunk.cz,
        });
    }

    // Удаление меша чанка
    removeChunkMesh(cx, cz) {
        const gl = this.gl;
        const key = `${cx},${cz}`;
        const mesh = this.chunkMeshes.get(key);
        if (mesh) {
            gl.deleteVertexArray(mesh.vao);
            mesh.buffers.forEach(b => gl.deleteBuffer(b));
            gl.deleteBuffer(mesh.ibo);
            this.chunkMeshes.delete(key);
        }
    }

    // Матрицы
    perspective(fov, aspect, near, far) {
        const f = 1.0 / Math.tan(fov / 2);
        const nf = 1 / (near - far);
        return new Float32Array([
            f / aspect, 0, 0, 0,
            0, f, 0, 0,
            0, 0, (far + near) * nf, -1,
            0, 0, 2 * far * near * nf, 0,
        ]);
    }

    lookAt(eye, center, up) {
        let z0 = eye[0] - center[0], z1 = eye[1] - center[1], z2 = eye[2] - center[2];
        let len = 1 / Math.hypot(z0, z1, z2);
        z0 *= len; z1 *= len; z2 *= len;
        
        let x0 = up[1] * z2 - up[2] * z1;
        let x1 = up[2] * z0 - up[0] * z2;
        let x2 = up[0] * z1 - up[1] * z0;
        len = Math.hypot(x0, x1, x2);
        if (!len) { x0 = 0; x1 = 0; x2 = 0; } else { len = 1 / len; x0 *= len; x1 *= len; x2 *= len; }
        
        const y0 = z1 * x2 - z2 * x1;
        const y1 = z2 * x0 - z0 * x2;
        const y2 = z0 * x1 - z1 * x0;
        
        return new Float32Array([
            x0, y0, z0, 0,
            x1, y1, z1, 0,
            x2, y2, z2, 0,
            -(x0 * eye[0] + x1 * eye[1] + x2 * eye[2]),
            -(y0 * eye[0] + y1 * eye[1] + y2 * eye[2]),
            -(z0 * eye[0] + z1 * eye[1] + z2 * eye[2]),
            1,
        ]);
    }

    multiply(a, b) {
        const out = new Float32Array(16);
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                out[i * 4 + j] = 
                    a[i * 4 + 0] * b[0 * 4 + j] +
                    a[i * 4 + 1] * b[1 * 4 + j] +
                    a[i * 4 + 2] * b[2 * 4 + j] +
                    a[i * 4 + 3] * b[3 * 4 + j];
            }
        }
        return out;
    }

    render(alpha, deltaTime) {
        const gl = this.gl;
        this.resize();
        
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        
        // Матрицы камеры
        const aspect = this.canvas.width / this.canvas.height;
        const projection = this.perspective(
            this.camera.fov * Math.PI / 180,
            aspect,
            this.camera.near,
            this.camera.far
        );
        
        const cosPitch = Math.cos(this.camera.pitch);
        const forward = [
            cosPitch * Math.sin(this.camera.yaw),
            Math.sin(this.camera.pitch),
            cosPitch * Math.cos(this.camera.yaw),
        ];
        const center = [
            this.camera.position[0] + forward[0],
            this.camera.position[1] + forward[1],
            this.camera.position[2] + forward[2],
        ];
        const view = this.lookAt(this.camera.position, center, [0, 1, 0]);
        // Матрицы хранятся по столбцам, поэтому multiply(view, projection) = P * V
        const viewProj = this.multiply(view, projection);
        const skyView = new Float32Array(view);
        skyView[12] = skyView[13] = skyView[14] = 0;
        const skyViewProj = this.multiply(skyView, projection);
        
        // Отрисовка неба
        gl.depthMask(false);
        gl.disable(gl.CULL_FACE);
        gl.useProgram(this.skyProgram);
        gl.uniformMatrix4fv(gl.getUniformLocation(this.skyProgram, 'uViewProj'), false, skyViewProj);
        gl.uniform1f(gl.getUniformLocation(this.skyProgram, 'uTime'), performance.now());
        
        const dayLight = this.world.isDayTime() ? 1.0 : 0.1;
        gl.uniform1f(gl.getUniformLocation(this.skyProgram, 'uDayLight'), dayLight);
        
        const sunAngle = this.world.getSunAngle();
        gl.uniform3f(gl.getUniformLocation(this.skyProgram, 'uSunDir'),
            Math.cos(sunAngle), Math.sin(sunAngle), 0.3);
        gl.uniform3f(gl.getUniformLocation(this.skyProgram, 'uMoonDir'),
            -Math.cos(sunAngle), -Math.sin(sunAngle), 0.3);
        
        gl.bindVertexArray(this.skyVAO);
        gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0);
        
        gl.depthMask(true);
        gl.enable(gl.CULL_FACE);
        
        // Отрисовка чанков
        gl.useProgram(this.blockProgram);
        gl.uniformMatrix4fv(gl.getUniformLocation(this.blockProgram, 'uViewProj'), false, viewProj);
        const modelLocation = gl.getUniformLocation(this.blockProgram, 'uModel');
        const model = new Float32Array([
            1, 0, 0, 0,
            0, 1, 0, 0,
            0, 0, 1, 0,
            0, 0, 0, 1,
        ]);
        gl.uniform1f(gl.getUniformLocation(this.blockProgram, 'uTime'), performance.now());
        
        // Текстура
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.atlasTexture);
        gl.uniform1i(gl.getUniformLocation(this.blockProgram, 'uAtlas'), 0);
        
        // Туман
        const fogColor = dayLight > 0.5 ? [0.7, 0.8, 0.9] : [0.05, 0.05, 0.1];
        gl.uniform3fv(gl.getUniformLocation(this.blockProgram, 'uFogColor'), fogColor);
        gl.uniform1f(gl.getUniformLocation(this.blockProgram, 'uFogStart'), this.camera.far * 0.7);
        gl.uniform1f(gl.getUniformLocation(this.blockProgram, 'uFogEnd'), this.camera.far);
        gl.uniform3fv(gl.getUniformLocation(this.blockProgram, 'uCameraPos'), this.camera.position);
        gl.uniform1f(gl.getUniformLocation(this.blockProgram, 'uDayLight'), dayLight);
        
        // Отрисовка всех чанков
        gl.bindVertexArray(null);
        for (const [key, mesh] of this.chunkMeshes) {
            // Frustum culling можно добавить позже
            model[12] = mesh.cx * CHUNK_SIZE;
            model[14] = mesh.cz * CHUNK_SIZE;
            gl.uniformMatrix4fv(modelLocation, false, model);
            gl.bindVertexArray(mesh.vao);
            gl.drawElements(gl.TRIANGLES, mesh.indexCount, gl.UNSIGNED_INT, 0);
        }
        gl.bindVertexArray(null);
    }

    setCamera(position, yaw, pitch) {
        this.camera.position = position;
        this.camera.yaw = yaw;
        this.camera.pitch = pitch;
    }

    dispose() {
        const gl = this.gl;
        for (const [key, mesh] of this.chunkMeshes) {
            gl.deleteVertexArray(mesh.vao);
            mesh.buffers.forEach(b => gl.deleteBuffer(b));
            gl.deleteBuffer(mesh.ibo);
        }
        this.chunkMeshes.clear();
        gl.deleteTexture(this.atlasTexture);
        gl.deleteProgram(this.blockProgram);
        gl.deleteProgram(this.skyProgram);
    }
}
