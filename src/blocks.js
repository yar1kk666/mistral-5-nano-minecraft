export const Block = Object.freeze({
  AIR: 0,
  GRASS: 1,
  DIRT: 2,
  STONE: 3,
  SAND: 4,
  LOG: 5,
  LEAVES: 6,
  WATER: 7,
  PLANKS: 8,
  CRYSTAL: 9,
  BEDROCK: 10,
});

const block = (id, name, solid, opaque, tiles, color) => ({ id, name, solid, opaque, tiles, color });

export const BLOCKS = [
  block(Block.AIR, 'Воздух', false, false, null, '#000000'),
  block(Block.GRASS, 'Трава', true, true, [1, 1, 0, 2, 1, 1], '#5b9b4a'),
  block(Block.DIRT, 'Земля', true, true, [2, 2, 2, 2, 2, 2], '#866043'),
  block(Block.STONE, 'Камень', true, true, [3, 3, 3, 3, 3, 3], '#7d7d82'),
  block(Block.SAND, 'Песок', true, true, [4, 4, 4, 4, 4, 4], '#d6c482'),
  block(Block.LOG, 'Бревно', true, true, [5, 5, 6, 6, 5, 5], '#6e4d2d'),
  block(Block.LEAVES, 'Листья', true, false, [7, 7, 7, 7, 7, 7], '#356b3a'),
  block(Block.WATER, 'Вода', false, false, [8, 8, 8, 8, 8, 8], '#3278c8'),
  block(Block.PLANKS, 'Доски', true, true, [9, 9, 9, 9, 9, 9], '#a67846'),
  block(Block.CRYSTAL, 'Кристалл', true, true, [10, 10, 10, 10, 10, 10], '#7850c8'),
  block(Block.BEDROCK, 'Бедрок', true, true, [11, 11, 11, 11, 11, 11], '#2d2d32'),
];

export const HOTBAR = [
  Block.GRASS,
  Block.DIRT,
  Block.STONE,
  Block.SAND,
  Block.LOG,
  Block.PLANKS,
  Block.LEAVES,
  Block.WATER,
  Block.CRYSTAL,
];

export function getBlock(id) {
  return BLOCKS[id] ?? BLOCKS[Block.AIR];
}

export function isSolid(id) {
  return getBlock(id).solid;
}

export function isOpaque(id) {
  return getBlock(id).opaque;
}
