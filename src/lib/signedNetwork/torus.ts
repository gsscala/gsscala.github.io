export function wrap(v: number, size: number): number {
  return ((v % size) + size) % size;
}

export function torusDelta(from: number, to: number, size: number): number {
  let d = (to - from) % size;
  if (d > size / 2) d -= size;
  else if (d < -size / 2) d += size;
  return d;
}

/**
 * Smooth periodic window equal to 1 at (0, 0) and 0 with zero derivative
 * at the torus antipodes (|dx| = W/2 or |dy| = H/2).
 * Accepts precomputed invW = Math.PI / width, invH = Math.PI / height.
 */
export function torusWindow(
  dx: number,
  dy: number,
  invW: number,
  invH: number
): number {
  const cx = Math.cos(dx * invW);
  const cy = Math.cos(dy * invH);
  return cx * cx * cy * cy;
}

export function forEachWrapOffset(
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  width: number,
  height: number,
  fn: (ox: number, oy: number) => void
) {
  const xNeg = maxX > width;
  const xPos = minX < 0;
  const yNeg = maxY > height;
  const yPos = minY < 0;
  fn(0, 0);
  if (yPos) fn(0, height);
  if (yNeg) fn(0, -height);
  if (xPos) {
    fn(width, 0);
    if (yPos) fn(width, height);
    if (yNeg) fn(width, -height);
  }
  if (xNeg) {
    fn(-width, 0);
    if (yPos) fn(-width, height);
    if (yNeg) fn(-width, -height);
  }
}
