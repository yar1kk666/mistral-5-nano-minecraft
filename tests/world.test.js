import test from 'node:test';
import assert from 'node:assert/strict';
import { Block } from '../src/blocks.js';
import { CHUNKS_PER_AXIS, SEA_LEVEL, World, terrainHeight } from '../src/world.js';

test('world generation creates chunks, bedrock and terrain', () => {
  const world = new World({ seed: 42 });
  assert.equal(world.chunks.size, CHUNKS_PER_AXIS * CHUNKS_PER_AXIS);
  assert.equal(world.getBlock(0, 0, 0), Block.BEDROCK);
  assert.equal(world.getBlock(-1, 10, 10), Block.AIR);
  assert.equal(terrainHeight(10, 10, 42), terrainHeight(10, 10, 42));

  let hasWater = false;
  let hasGrass = false;
  for (let x = 0; x < world.size; x += 1) {
    for (let z = 0; z < world.size; z += 1) {
      for (let y = 0; y < 40; y += 1) {
        const id = world.getBlock(x, y, z);
        if (id === Block.WATER) hasWater = true;
        if (id === Block.GRASS) hasGrass = true;
      }
    }
  }
  assert.equal(hasGrass, true);
  assert.equal(hasWater, true);
  assert.ok(SEA_LEVEL > 0);
});

test('block edits survive serialization', () => {
  const world = new World({ seed: 7 });
  world.setBlock(10, 40, 10, Block.CRYSTAL);
  const restored = World.deserialize(JSON.parse(JSON.stringify(world.serialize())));
  assert.equal(restored.seed, 7);
  assert.equal(restored.getBlock(10, 40, 10), Block.CRYSTAL);
});

test('empty worlds can be assembled manually', () => {
  const world = new World({ generate: false });
  world.ensureChunk(0, 0);
  world.setBlock(1, 2, 3, Block.STONE);
  assert.equal(world.getBlock(1, 2, 3), Block.STONE);
  assert.equal(world.getBlock(2, 2, 3), Block.AIR);
});
