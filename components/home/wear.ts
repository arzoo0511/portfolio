// The patchy ink of a rubber stamp, as a small tile used to mask the seals. An SVG
// noise filter looks the same but freezes the page for a third of a second.

import { clamp, ease, lerp } from "@/components/showcase/stage";

const SIZE = 300;

/** Smooth random blobs about `cell` pixels wide that repeat across the tile. */
function blobs(cell: number) {
  const n = Math.round(SIZE / cell);
  const v = Float32Array.from({ length: n * n }, () => Math.random());
  return (x: number, y: number) => {
    const [u, w] = [(x / SIZE) * n, (y / SIZE) * n];
    const [i, j] = [Math.floor(u), Math.floor(w)];
    const [a, b] = [ease(u - i), ease(w - j)];
    const at = (p: number, q: number) => v[(q % n) * n + (p % n)];
    return lerp(lerp(at(i, j), at(i + 1, j), a), lerp(at(i, j + 1), at(i + 1, j + 1), a), b);
  };
}

export function mountWear(root: HTMLElement) {
  const c = document.createElement("canvas");
  c.width = c.height = SIZE;
  const g = c.getContext("2d");
  if (!g) return;
  const image = g.createImageData(SIZE, SIZE);
  const [grain, patch] = [blobs(2.5), blobs(22)];
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) image.data[(y * SIZE + x) * 4 + 3] = 255 * clamp((grain(x, y) * 0.62 + patch(x, y) * 0.38 - 0.27) * 9);
  g.putImageData(image, 0, 0);
  root.style.setProperty("--wear", `url(${c.toDataURL()})`);
}
