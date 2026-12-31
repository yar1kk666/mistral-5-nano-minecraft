import { ATLAS_COLS, ATLAS_SIZE, TILE_SIZE } from './atlas.js';
import { mat4LookAt, mat4Perspective, multiplyMat4 } from './math.js';

const VERTEX_SHADER = `#version 300 es
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUV;
uniform mat4 uViewProjection;
out vec3 vNormal;
out vec2 vUV;
out vec3 vWorldPosition;
void main() {
  vNormal = aNormal;
  vUV = aUV;
  vWorldPosition = aPosition;
  gl_Position = uViewProjection * vec4(aPosition, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec2 vUV;
in vec3 vWorldPosition;
uniform sampler2D uAtlas;
uniform vec3 uCameraPosition;
uniform vec3 uFogColor;
out vec4 outColor;
void main() {
  vec4 texel = texture(uAtlas, vUV);
  if (texel.a < 0.08) discard;
  float directional = 0.72 + max(dot(normalize(vNormal), normalize(vec3(0.4, 0.8, 0.3))), 0.0) * 0.28;
  float distanceToCamera = distance(uCameraPosition, vWorldPosition);
  float fog = smoothstep(32.0, 78.0, distanceToCamera);
  vec3 color = mix(texel.rgb * directional, uFogColor, fog);
  outColor = vec4(color, texel.a);
}`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message || 'Ошибка компиляции шейдера');
  }
  return shader;
}

function createProgram(gl) {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || 'Ошибка сборки шейдерной программы');
  }
  return program;
}

function mulberry32(seed) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clampColor = (value) => Math.max(0, Math.min(255, Math.round(value)));
const shade = (color, amount, alpha = 255) => `rgba(${clampColor(color[0] + amount)}, ${clampColor(color[1] + amount)}, ${clampColor(color[2] + amount)}, ${alpha / 255})`;

function paintTile(ctx, index, color, alpha = 255) {
  const x = (index % ATLAS_COLS) * TILE_SIZE;
  const y = Math.floor(index / ATLAS_COLS) * TILE_SIZE;
  const random = mulberry32(1000 + index * 97);
  ctx.fillStyle = shade(color, 0, alpha);
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
  for (let i = 0; i < 170; i += 1) {
    const px = x + Math.floor(random() * 16) * 2;
    const py = y + Math.floor(random() * 16) * 2;
    ctx.fillStyle = shade(color, (random() - 0.5) * 42, alpha);
    ctx.fillRect(px, py, 2, 2);
  }
  return { x, y, random };
}

function createAtlasCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_SIZE;
  canvas.height = ATLAS_SIZE;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  paintTile(ctx, 0, [91, 155, 74]);
  const grassSide = paintTile(ctx, 1, [134, 96, 67]);
  for (let px = 0; px < TILE_SIZE; px += 2) {
    const depth = 6 + Math.floor(grassSide.random() * 7);
    ctx.fillStyle = shade([91, 155, 74], (grassSide.random() - 0.5) * 30);
    ctx.fillRect(grassSide.x + px, grassSide.y, 2, depth);
  }
  paintTile(ctx, 2, [134, 96, 67]);
  const stone = paintTile(ctx, 3, [125, 125, 130]);
  ctx.strokeStyle = 'rgba(55, 55, 62, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(stone.x + 4, stone.y + 20);
  ctx.lineTo(stone.x + 14, stone.y + 12);
  ctx.lineTo(stone.x + 26, stone.y + 16);
  ctx.stroke();
  paintTile(ctx, 4, [214, 196, 130]);
  const logSide = paintTile(ctx, 5, [110, 77, 45]);
  ctx.fillStyle = 'rgba(55, 35, 20, 0.45)';
  for (const offset of [6, 20, 27]) ctx.fillRect(logSide.x + offset, logSide.y, 2, TILE_SIZE);
  const logTop = paintTile(ctx, 6, [154, 112, 62]);
  ctx.strokeStyle = 'rgba(85, 55, 28, 0.65)';
  ctx.lineWidth = 2;
  for (const inset of [5, 11, 17]) ctx.strokeRect(logTop.x + inset, logTop.y + inset, TILE_SIZE - inset * 2, TILE_SIZE - inset * 2);
  const leaves = paintTile(ctx, 7, [53, 107, 58], 245);
  for (let i = 0; i < 14; i += 1) {
    ctx.clearRect(leaves.x + Math.floor(leaves.random() * 16) * 2, leaves.y + Math.floor(leaves.random() * 16) * 2, 2, 2);
  }
  const water = paintTile(ctx, 8, [50, 120, 200], 178);
  ctx.strokeStyle = 'rgba(160, 215, 255, 0.35)';
  ctx.lineWidth = 2;
  for (const offset of [7, 19, 27]) {
    ctx.beginPath();
    ctx.moveTo(water.x + 3, water.y + offset);
    ctx.lineTo(water.x + 28, water.y + offset);
    ctx.stroke();
  }
  const planks = paintTile(ctx, 9, [166, 120, 70]);
  ctx.fillStyle = 'rgba(85, 55, 28, 0.5)';
  for (const offset of [7, 15, 23, 31]) ctx.fillRect(planks.x, planks.y + offset, TILE_SIZE, 2);
  ctx.fillRect(planks.x + 20, planks.y, 2, 8);
  ctx.fillRect(planks.x + 10, planks.y + 16, 2, 8);
  const crystal = paintTile(ctx, 10, [120, 80, 200]);
  ctx.strokeStyle = 'rgba(190, 240, 255, 0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(crystal.x + 5, crystal.y + 27);
  ctx.lineTo(crystal.x + 26, crystal.y + 5);
  ctx.moveTo(crystal.x + 14, crystal.y + 29);
  ctx.lineTo(crystal.x + 29, crystal.y + 14);
  ctx.stroke();
  paintTile(ctx, 11, [45, 45, 50]);
  return canvas;
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = canvas.getContext('webgl2', { antialias: true, alpha: false });
    if (!this.gl) throw new Error('WebGL2 не поддерживается вашим браузером');
    this.meshes = new Map();
    this.program = createProgram(this.gl);
    this.uniforms = {
      viewProjection: this.gl.getUniformLocation(this.program, 'uViewProjection'),
      atlas: this.gl.getUniformLocation(this.program, 'uAtlas'),
      camera: this.gl.getUniformLocation(this.program, 'uCameraPosition'),
      fog: this.gl.getUniformLocation(this.program, 'uFogColor'),
    };
    this.texture = this.createTexture();
    this.gl.enable(this.gl.DEPTH_TEST);
    this.gl.enable(this.gl.CULL_FACE);
    this.gl.cullFace(this.gl.BACK);
    this.gl.frontFace(this.gl.CCW);
  }

  createTexture() {
    const gl = this.gl;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, createAtlasCanvas());
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  deleteMesh(entry) {
    const gl = this.gl;
    gl.deleteVertexArray(entry.vao);
    gl.deleteBuffer(entry.vbo);
    gl.deleteBuffer(entry.ibo);
  }

  setChunk(key, mesh) {
    const gl = this.gl;
    const previous = this.meshes.get(key);
    if (previous) this.deleteMesh(previous);
    this.meshes.delete(key);
    if (!mesh.indices.length) return;

    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    const ibo = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
    const stride = 8 * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 3 * 4);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 6 * 4);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    this.meshes.set(key, {
      vao,
      vbo,
      ibo,
      opaqueCount: mesh.opaqueCount,
      transparentCount: mesh.transparentCount,
    });
  }

  resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.floor(this.canvas.clientWidth * ratio));
    const height = Math.max(1, Math.floor(this.canvas.clientHeight * ratio));
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
  }

  render(camera) {
    const gl = this.gl;
    this.resize();
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0.53, 0.72, 0.9, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.program);

    const projection = mat4Perspective(Math.PI / 3, this.canvas.width / this.canvas.height, 0.1, 180);
    const view = mat4LookAt(camera.position, camera.target);
    gl.uniformMatrix4fv(this.uniforms.viewProjection, false, multiplyMat4(projection, view));
    gl.uniform3fv(this.uniforms.camera, camera.position);
    gl.uniform3fv(this.uniforms.fog, [0.53, 0.72, 0.9]);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.uniform1i(this.uniforms.atlas, 0);

    gl.disable(gl.BLEND);
    gl.depthMask(true);
    for (const entry of this.meshes.values()) {
      if (!entry.opaqueCount) continue;
      gl.bindVertexArray(entry.vao);
      gl.drawElements(gl.TRIANGLES, entry.opaqueCount, gl.UNSIGNED_INT, 0);
    }

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    for (const entry of this.meshes.values()) {
      if (!entry.transparentCount) continue;
      gl.bindVertexArray(entry.vao);
      gl.drawElements(gl.TRIANGLES, entry.transparentCount, gl.UNSIGNED_INT, entry.opaqueCount * 4);
    }
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
  }
}
