/**
 * The paint splat from the Sunstar labels, generated as a path.
 * Unit size: the solid core has a radius of ~1, droplets reach out to ~1.9.
 */
export function splatPath(seed: number, arms = 12): string {
  let s = seed;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const pts: [number, number][] = [];
  const add = (angle: number, r: number) => pts.push([Math.cos(angle) * r, Math.sin(angle) * r]);

  for (let i = 0; i < arms; i++) {
    const a = ((i + (rnd() - 0.5) * 0.45) / arms) * Math.PI * 2;
    const len = 0.22 + rnd() * 0.68;
    const step = (Math.PI * 2) / arms;
    const stem = 0.045 + rnd() * 0.02;
    const bulb = 0.05 + rnd() * 0.045;
    add(a - step * 0.42, 1);
    add(a - stem * 1.7, 1.06);
    add(a - stem, 1 + len * 0.5);
    add(a - bulb, 1 + len * 0.85);
    add(a, 1 + len);
    add(a + bulb, 1 + len * 0.85);
    add(a + stem, 1 + len * 0.5);
    add(a + stem * 1.7, 1.06);
  }

  // Closed Catmull-Rom spline converted to beziers
  const n = pts.length;
  const f = (v: number) => v.toFixed(3);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}
