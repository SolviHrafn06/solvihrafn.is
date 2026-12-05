export const WIDTH = 360;
export const HEIGHT = 420;
export const BALL = 6;
export const CUP = 12;
const box = (x, y, w, h) => ({ x, y, w, h });
export const holes = [
  { name: 'Krókurinn', tee: [65, 365], cup: [290, 60], walls: [box(0, 235, 240, 18), box(122, 120, 238, 18)] },
  { name: 'Sikksakk', tee: [70, 365], cup: [290, 60], walls: [box(112, 273, 248, 18), box(0, 176, 249, 18), box(134, 102, 226, 18)] },
  { name: 'Eyjan', tee: [180, 367], cup: [180, 52], walls: [box(117, 144, 126, 138)] },
  { name: 'Mjóa leiðin', tee: [80, 344], cup: [290, 73], walls: [box(123, 236, 237, 17), box(0, 158, 91, 17), box(155, 158, 205, 17)] },
  { name: 'Hinum megin', tee: [65, 90], cup: [289, 90], walls: [box(167, 0, 26, 295)] },
  { name: 'Tvær eyjar', tee: [286, 365], cup: [72, 57], walls: [box(75, 233, 180, 27), box(100, 128, 185, 27)] },
  { name: 'Hornið', tee: [75, 74], cup: [281, 67], walls: [box(149, 0, 19, 267), box(149, 249, 130, 18)] },
  { name: 'Sundið', tee: [74, 360], cup: [280, 65], walls: [box(0, 240, 155, 22), box(205, 240, 155, 22), box(96, 118, 174, 22)] },
  { name: 'Boginn', tee: [59, 358], cup: [300, 340], walls: [box(132, 133, 18, 287), box(212, 63, 18, 214)] },
  { name: 'Rennan', tee: [70, 374], cup: [280, 51], walls: [box(103, 290, 257, 18), box(0, 177, 207, 18), box(121, 92, 239, 18)] },
  { name: 'Framhjá', tee: [55, 216], cup: [303, 216], walls: [box(125, 96, 23, 165), box(201, 185, 23, 148)] },
  { name: 'Hliðin', tee: [179, 365], cup: [178, 66], walls: [box(0, 266, 263, 20), box(96, 147, 264, 20)] },
];

export function challenge(date) {
  const index = Math.floor(Date.parse(date + 'T00:00:00Z') / 86400000);
  return holes[((index % holes.length) + holes.length) % holes.length];
}

export function inside(point, hole) {
  const [x, y] = point;
  return x >= BALL && x <= WIDTH - BALL && y >= BALL && y <= HEIGHT - BALL &&
    hole.walls.every(w => x <= w.x - BALL || x >= w.x + w.w + BALL || y <= w.y - BALL || y >= w.y + w.h + BALL);
}

export function shot(hole, start, angle, power) {
  const radians = angle * Math.PI / 180;
  const speed = Math.max(0, Math.min(100, power)) * 0.068;
  let [x, y] = start;
  let vx = Math.sin(radians) * speed, vy = -Math.cos(radians) * speed;
  let hit = false;
  const frames = [[x,y]];
  for (let i = 0; i < 500 && Math.hypot(vx, vy) > 0.11; i++) {
    for (let sub = 0; sub < 4; sub++) {
      const nx = x + vx / 4, ny = y + vy / 4;
      if (inside([nx,y], hole)) x = nx;
      else vx *= -0.72;
      if (inside([x,ny], hole)) y = ny;
      else vy *= -0.72;
      if (Math.hypot(x - hole.cup[0], y - hole.cup[1]) <= CUP - 2 && Math.hypot(vx, vy) <= 3.5) {
        [x, y] = hole.cup;
        hit = true;
        break;
      }
    }
    frames.push([x,y]);
    if (hit) break;
    vx *= 0.984;
    vy *= 0.984;
  }
  return { point: [x,y], frames, hit };
}

export function pullAim(point, pointer) {
  const dx = point[0] - pointer[0], dy = point[1] - pointer[1];
  return { angle: (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360, power: Math.min(100, Math.round(Math.hypot(dx, dy) / 0.85)) };
}

