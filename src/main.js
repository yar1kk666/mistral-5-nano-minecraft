import { Block, HOTBAR, getBlock } from './blocks.js';
import { GameAudio } from './audio.js';
import { buildChunkMesh } from './mesh.js';
import { Player, blockIntersectsBox, raycastVoxel } from './player.js';
import { Renderer } from './renderer.js';
import { CHUNK_SIZE, CHUNKS_PER_AXIS, World, chunkKey } from './world.js';

const SAVE_KEY = 'aether-voxels-save-v1';
const $ = (id) => document.getElementById(id);
const canvas = $('game');
const startScreen = $('start-screen');
const pauseScreen = $('pause-screen');
const hud = $('hud');
const hotbar = $('hotbar');
const selectedBlock = $('selected-block');
const toast = $('toast');

function randomSeed() {
  const values = new Uint32Array(1);
  crypto.getRandomValues(values);
  return values[0];
}

function loadWorld() {
  try {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) return World.deserialize(JSON.parse(saved));
  } catch (error) {
    console.warn('Не удалось загрузить сохранение', error);
  }
  return new World({ seed: randomSeed() });
}

let world = loadWorld();
const player = new Player(world);
const audio = new GameAudio();
let renderer;
try {
  renderer = new Renderer(canvas);
} catch (error) {
  document.querySelector('.lead').textContent = error.message;
  throw error;
}

const keys = {
  forward: false,
  back: false,
  left: false,
  right: false,
  jump: false,
  sprint: false,
};
let selected = 0;
let playing = false;
let started = false;
let lastTime = performance.now();
let fpsTime = 0;
let frames = 0;
let saveElapsed = 0;
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 1800);
}

function updateHotbar() {
  [...hotbar.children].forEach((slot, index) => slot.classList.toggle('active', index === selected));
  selectedBlock.textContent = getBlock(HOTBAR[selected]).name;
}

HOTBAR.forEach((id, index) => {
  const definition = getBlock(id);
  const slot = document.createElement('div');
  slot.className = 'slot';
  slot.style.background = definition.color;
  slot.title = definition.name;
  const number = document.createElement('span');
  number.className = 'number';
  number.textContent = String(index + 1);
  slot.append(number, document.createTextNode(definition.name));
  hotbar.append(slot);
});
updateHotbar();

function rebuildChunk(cx, cz) {
  if (cx < 0 || cz < 0 || cx >= CHUNKS_PER_AXIS || cz >= CHUNKS_PER_AXIS) return;
  renderer.setChunk(chunkKey(cx, cz), buildChunkMesh(world, cx, cz));
}

function rebuildAll() {
  for (let cx = 0; cx < CHUNKS_PER_AXIS; cx += 1) {
    for (let cz = 0; cz < CHUNKS_PER_AXIS; cz += 1) rebuildChunk(cx, cz);
  }
}

function rebuildAround(x, z) {
  const cx = Math.floor(x / CHUNK_SIZE);
  const cz = Math.floor(z / CHUNK_SIZE);
  const localX = ((x % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
  const localZ = ((z % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
  const targets = new Set([chunkKey(cx, cz)]);
  if (localX === 0) targets.add(chunkKey(cx - 1, cz));
  if (localX === CHUNK_SIZE - 1) targets.add(chunkKey(cx + 1, cz));
  if (localZ === 0) targets.add(chunkKey(cx, cz - 1));
  if (localZ === CHUNK_SIZE - 1) targets.add(chunkKey(cx, cz + 1));
  for (const key of targets) {
    const [targetX, targetZ] = key.split(',').map(Number);
    rebuildChunk(targetX, targetZ);
  }
}

function save(showConfirmation = true) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(world.serialize()));
    if (showConfirmation) showToast('Мир сохранён');
  } catch (error) {
    console.warn('Не удалось сохранить мир', error);
    showToast('Не удалось сохранить мир');
  }
}

function currentHit() {
  return raycastVoxel(world, player.getEyePosition(), player.getForward());
}

function breakBlock() {
  const hit = currentHit();
  if (!hit) return;
  const [x, y, z] = hit.block;
  if (world.getBlock(x, y, z) === Block.BEDROCK) {
    showToast('Бедрок нельзя разрушить');
    return;
  }
  world.setBlock(x, y, z, Block.AIR);
  rebuildAround(x, z);
  audio.breakBlock();
}

function placeBlock() {
  const hit = currentHit();
  if (!hit) return;
  const [x, y, z] = hit.adjacent;
  const current = world.getBlock(x, y, z);
  if (current !== Block.AIR && current !== Block.WATER) return;
  if (blockIntersectsBox(x, y, z, player.getAABB())) return;
  world.setBlock(x, y, z, HOTBAR[selected]);
  rebuildAround(x, z);
  audio.placeBlock();
}

function createNewWorld() {
  if (!window.confirm('Создать новый мир? Текущие изменения будут удалены.')) return;
  world = new World({ seed: randomSeed() });
  player.setWorld(world);
  rebuildAll();
  save(false);
  showToast('Создан новый мир');
}

function requestPlay() {
  audio.ensure();
  started = true;
  const request = canvas.requestPointerLock();
  if (request?.catch) request.catch(() => showToast('Нажмите на игровое поле для захвата курсора'));
}

$('play-button').addEventListener('click', requestPlay);
$('resume-button').addEventListener('click', requestPlay);
$('save-button').addEventListener('click', () => save());
$('reset-button').addEventListener('click', createNewWorld);

canvas.addEventListener('click', () => {
  if (started && !playing) requestPlay();
});
canvas.addEventListener('contextmenu', (event) => event.preventDefault());
canvas.addEventListener('mousedown', (event) => {
  if (!playing) return;
  if (event.button === 0) breakBlock();
  if (event.button === 2) placeBlock();
});
canvas.addEventListener('wheel', (event) => {
  if (!playing) return;
  event.preventDefault();
  selected = (selected + (event.deltaY > 0 ? 1 : -1) + HOTBAR.length) % HOTBAR.length;
  updateHotbar();
  audio.selectBlock();
}, { passive: false });

document.addEventListener('mousemove', (event) => {
  if (!playing) return;
  player.yaw += event.movementX * 0.0022;
  player.pitch -= event.movementY * 0.0022;
  player.pitch = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, player.pitch));
});

const keyMap = {
  KeyW: 'forward',
  ArrowUp: 'forward',
  KeyS: 'back',
  ArrowDown: 'back',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  Space: 'jump',
  ShiftLeft: 'sprint',
  ShiftRight: 'sprint',
};

window.addEventListener('keydown', (event) => {
  if (!playing) return;
  if (keyMap[event.code]) {
    keys[keyMap[event.code]] = true;
    if (event.code === 'Space') event.preventDefault();
  }
  if (/^Digit[1-9]$/.test(event.code)) {
    selected = Number(event.code.slice(-1)) - 1;
    updateHotbar();
    audio.selectBlock();
  }
});

window.addEventListener('keyup', (event) => {
  if (keyMap[event.code]) keys[keyMap[event.code]] = false;
});

document.addEventListener('pointerlockchange', () => {
  playing = document.pointerLockElement === canvas;
  if (playing) {
    startScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    hud.classList.remove('hidden');
  } else {
    Object.keys(keys).forEach((key) => { keys[key] = false; });
    if (started) pauseScreen.classList.remove('hidden');
  }
});

window.addEventListener('beforeunload', () => save(false));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) save(false);
});

rebuildAll();

function frame(time) {
  requestAnimationFrame(frame);
  const dt = Math.min((time - lastTime) / 1000, 0.05);
  lastTime = time;
  if (playing) {
    player.update(dt, keys);
    saveElapsed += dt;
    if (saveElapsed >= 15) {
      save(false);
      saveElapsed = 0;
    }
  }

  const eye = player.getEyePosition();
  const forward = player.getForward();
  renderer.render({
    position: eye,
    target: [eye[0] + forward[0], eye[1] + forward[1], eye[2] + forward[2]],
  });

  frames += 1;
  fpsTime += dt;
  if (fpsTime >= 0.5) {
    $('fps').textContent = `${Math.round(frames / fpsTime)} FPS`;
    $('coordinates').textContent = player.position.map((value) => value.toFixed(1)).join(', ');
    frames = 0;
    fpsTime = 0;
  }
}

requestAnimationFrame(frame);
