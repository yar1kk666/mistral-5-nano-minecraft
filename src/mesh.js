import { Block, BLOCKS, isOpaque } from './blocks.js';
import { tileUV } from './atlas.js';
import { CHUNK_SIZE, WORLD_HEIGHT, chunkKey } from './world.js';

export const FACES = [
  { direction: [1, 0, 0], corners: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]] },
  { direction: [-1, 0, 0], corners: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]] },
  { direction: [0, 1, 0], corners: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] },
  { direction: [0, -1, 0], corners: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
  { direction: [0, 0, 1], corners: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
  { direction: [0, 0, -1], corners: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]] },
];

const UV_CORNERS = [[0, 0], [1, 0], [1, 1], [0, 1]];

export function shouldRenderFace(block, neighbor) {
  if (block === Block.AIR) return false;
  if (neighbor === Block.AIR) return true;
  if (neighbor === block) return false;
  return !isOpaque(neighbor);
}

export function buildChunkMesh(world, cx, cz) {
  const chunk = world.chunks.get(chunkKey(cx, cz));
  const vertices = [];
  const opaqueIndices = [];
  const transparentIndices = [];
  if (!chunk) return { vertices: new Float32Array(), indices: new Uint32Array(), opaqueCount: 0, transparentCount: 0 };

  const originX = cx * CHUNK_SIZE;
  const originZ = cz * CHUNK_SIZE;

  for (let y = 0; y < WORLD_HEIGHT; y += 1) {
    for (let z = 0; z < CHUNK_SIZE; z += 1) {
      for (let x = 0; x < CHUNK_SIZE; x += 1) {
        const id = chunk.data[world.index(x, y, z)];
        if (id === Block.AIR) continue;
        const worldX = originX + x;
        const worldZ = originZ + z;

        for (let faceIndex = 0; faceIndex < FACES.length; faceIndex += 1) {
          const face = FACES[faceIndex];
          const [dx, dy, dz] = face.direction;
          const neighbor = world.getBlock(worldX + dx, y + dy, worldZ + dz);
          if (!shouldRenderFace(id, neighbor)) continue;

          const base = vertices.length / 8;
          const tile = BLOCKS[id].tiles[faceIndex];
          for (let cornerIndex = 0; cornerIndex < 4; cornerIndex += 1) {
            const corner = face.corners[cornerIndex];
            const [cornerU, cornerV] = UV_CORNERS[cornerIndex];
            const [u, v] = tileUV(tile, cornerU, cornerV);
            vertices.push(
              worldX + corner[0], y + corner[1], worldZ + corner[2],
              face.direction[0], face.direction[1], face.direction[2],
              u, v,
            );
          }
          const indices = [base, base + 1, base + 2, base, base + 2, base + 3];
          if (isOpaque(id)) opaqueIndices.push(...indices);
          else transparentIndices.push(...indices);
        }
      }
    }
  }

  return {
    vertices: new Float32Array(vertices),
    indices: new Uint32Array([...opaqueIndices, ...transparentIndices]),
    opaqueCount: opaqueIndices.length,
    transparentCount: transparentIndices.length,
  };
}
