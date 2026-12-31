import test from 'node:test';
import assert from 'node:assert/strict';
import { Block } from '../src/blocks.js';
import { Player, blockIntersectsBox, raycastVoxel } from '../src/player.js';
import { World } from '../src/world.js';

function emptyWorld() {
  const world = new World({ generate: false });
  world.ensureChunk(0, 0);
  return world;
}

test('solid blocks collide but water does not', () => {
  const world = emptyWorld();
  const player = new Player(world);
  world.setBlock(1, 11, 1, Block.STONE);
  player.position = [1.5, 11.5, 1.5];
  assert.equal(player.collides(), true);
  world.setBlock(1, 11, 1, Block.WATER);
  assert.equal(player.collides(), false);
});

test('raycast returns the hit block and an adjacent empty cell', () => {
  const world = emptyWorld();
  world.setBlock(2, 1, 1, Block.STONE);
  const hit = raycastVoxel(world, [0.5, 1.5, 1.5], [1, 0, 0]);
  assert.deepEqual(hit.block, [2, 1, 1]);
  assert.deepEqual(hit.adjacent, [1, 1, 1]);
});

test('block placement intersection uses the player AABB', () => {
  const box = { min: [0, 0, 0], max: [1, 2, 1] };
  assert.equal(blockIntersectsBox(0, 1, 0, box), true);
  assert.equal(blockIntersectsBox(2, 1, 0, box), false);
});
