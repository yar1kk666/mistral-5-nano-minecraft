import test from 'node:test';
import assert from 'node:assert/strict';
import { Block } from '../src/blocks.js';
import { FACES, buildChunkMesh, shouldRenderFace } from '../src/mesh.js';
import { World } from '../src/world.js';

function emptyWorld() {
  const world = new World({ generate: false });
  world.ensureChunk(0, 0);
  return world;
}

test('face corners have outward winding', () => {
  for (const face of FACES) {
    const [a, b, c] = face.corners;
    const ab = b.map((value, index) => value - a[index]);
    const ac = c.map((value, index) => value - a[index]);
    const cross = [
      ab[1] * ac[2] - ab[2] * ac[1],
      ab[2] * ac[0] - ab[0] * ac[2],
      ab[0] * ac[1] - ab[1] * ac[0],
    ];
    const dot = cross[0] * face.direction[0] + cross[1] * face.direction[1] + cross[2] * face.direction[2];
    assert.ok(dot > 0);
  }
});

test('single opaque block produces six faces', () => {
  const world = emptyWorld();
  world.setBlock(1, 1, 1, Block.STONE);
  const mesh = buildChunkMesh(world, 0, 0);
  assert.equal(mesh.opaqueCount, 36);
  assert.equal(mesh.transparentCount, 0);
  assert.equal(mesh.vertices.length, 24 * 8);
});

test('shared opaque faces are culled', () => {
  const world = emptyWorld();
  world.setBlock(1, 1, 1, Block.STONE);
  world.setBlock(2, 1, 1, Block.STONE);
  const mesh = buildChunkMesh(world, 0, 0);
  assert.equal(mesh.opaqueCount, 60);
});

test('water is submitted to the transparent pass', () => {
  const world = emptyWorld();
  world.setBlock(1, 1, 1, Block.WATER);
  const mesh = buildChunkMesh(world, 0, 0);
  assert.equal(mesh.opaqueCount, 0);
  assert.equal(mesh.transparentCount, 36);
  assert.equal(shouldRenderFace(Block.WATER, Block.WATER), false);
});
