export const ATLAS_COLS = 4;
export const ATLAS_ROWS = 4;
export const TILE_SIZE = 32;
export const ATLAS_SIZE = ATLAS_COLS * TILE_SIZE;

export function tileUV(tile, u, v) {
  const column = tile % ATLAS_COLS;
  const row = Math.floor(tile / ATLAS_COLS);
  const padding = 0.5 / ATLAS_SIZE;
  const u0 = (column * TILE_SIZE) / ATLAS_SIZE + padding;
  const u1 = ((column + 1) * TILE_SIZE) / ATLAS_SIZE - padding;
  const v0 = 1 - ((row + 1) * TILE_SIZE) / ATLAS_SIZE + padding;
  const v1 = 1 - (row * TILE_SIZE) / ATLAS_SIZE - padding;
  return [u0 + (u1 - u0) * u, v0 + (v1 - v0) * v];
}
