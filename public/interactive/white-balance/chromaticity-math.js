const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
const norm = a => Math.hypot(...a);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export function angularError([r, b], [r0, b0]) {
  const estimate = [r, 1, b];
  const reference = [r0, 1, b0];
  return Math.atan2(norm(cross(estimate, reference)), dot(estimate, reference)) * 180 / Math.PI;
}

export function insideLimit(point, reference, limit = 3) {
  return point.every(value => Number.isFinite(value) && value > 0) && angularError(point, reference) <= limit + 1e-9;
}

export function contour(reference, degrees, steps = 360) {
  const raw = [reference[0], 1, reference[1]];
  const u = raw.map(v => v / norm(raw));
  const perpendicular = cross(u, [0, 0, 1]);
  const a = perpendicular.map(v => v / norm(perpendicular));
  const b = cross(u, a);
  const theta = degrees * Math.PI / 180;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const phase = i * 2 * Math.PI / steps;
    const v = u.map((value, j) => Math.cos(theta) * value + Math.sin(theta) * (Math.cos(phase) * a[j] + Math.sin(phase) * b[j]));
    return [v[0] / v[1], v[2] / v[1]];
  });
}
