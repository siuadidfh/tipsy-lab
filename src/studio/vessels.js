// Units are approximately 45 mm. Every profile describes both sides of the
// glass wall, including the solid heel, so that the light can exit the glass.
const WALL = 12,
  INNER = 13,
  STEM = 14,
  BASE = 15,
  LIP = 11,
  STEEL = 4,
  GOLD = 5;
const shapes = {
  rocks: [1, 1.93, 0.896, 0.23, 0.977],
  cup: [2, 2.43, 0.656, 0.101, 0.896],
  tall: [2, 2.69, 0.682, 0.18, 0.718],
  martini: [3, 2.75, 0.799, 1.46, 1.303],
  wine: [4, 2.77, 0.702, 1.1, 0.808],
  mixing: [5, 2.54, 0.855, 0.205, 0.9],
  shaker: [6, 2.35, 0.645, 0.051, 0.853],
  margarita: [7, 2.56, 0.754, 1.29, 1.265],
};
const types = {
  冰杯: 'cup',
  马天尼杯: 'martini',
  玛格丽特杯: 'margarita',
  葡萄酒杯: 'wine',
  柯林杯: 'tall',
  高球杯: 'tall',
};
export function shapeFor(recipe, scene) {
  return scene.vessel === 'glass' ? types[recipe.glass] || 'rocks' : scene.vessel;
}

export function vesselProfile(shape, closed = false) {
  const [id, h, base, floor, top] = shapes[shape];
  const pairs = [],
    faces = [];
  function line(y0, r0, y1, r1, material, normalA, normalB) {
    const slope = (r0 - r1) / (y1 - y0 || 1);
    pairs.push(y0, r0, y1, r1);
    faces.push(material, normalA ?? slope, normalB ?? slope);
  }
  function rim(amount) {
    line(h - 0.021, top, h - 0.005, top - 0.004, LIP, 0.06, 1.21);
    line(h - 0.005, top - 0.004, h, top - amount * 0.5, LIP, 1.2, 9);
    line(h - 0.005, top - amount + 0.004, h, top - amount * 0.5, LIP, -1.2, -9);
    line(h - 0.021, top - amount, h - 0.005, top - amount + 0.004, LIP, -0.06, -1.21);
  }
  if (shape === 'shaker') {
    line(0.018, 0, 0.018, base - 0.036, STEEL);
    line(0, base - 0.036, 0.033, base, STEEL, -9, -0.02);
    line(0.033, base, 0.074, base + 0.003, STEEL, 0.24, 0.1);
    line(0.074, base + 0.003, 0.086, base - 0.006, STEEL, 0.15, 1.24);
    line(0.086, base - 0.006, 0.108, base - 0.008, STEEL, -0.21, 0.04);
    line(0.108, base - 0.008, 0.15, base + 0.001, STEEL, -0.6, -0.07);
    line(0.15, base + 0.001, h - 0.041, top - 0.006, STEEL);
    line(h - 0.041, top - 0.006, h - 0.019, top + 0.003, STEEL, -0.09, -0.76);
    line(h - 0.019, top + 0.003, h, top - 0.009, STEEL, -0.13, 5.4);
    if (closed) {
      line(h - 0.01, top - 0.05, h + 0.01, top - 0.009, STEEL, -0.22, -3);
      line(h + 0.01, top - 0.05, h + 0.075, top - 0.063, STEEL, 0.087, 0.24);
      line(h + 0.075, top - 0.063, h + 0.091, top - 0.077, STEEL, 0.32, 1.5);
      line(h + 0.091, top - 0.077, h + 0.108, top - 0.075, STEEL, -0.82, -0.07);
      line(h + 0.108, top - 0.075, h + 1.08, 0.624, STEEL);
      line(h + 1.08, 0.624, h + 1.12, 0.626, STEEL, -0.22, -0.12);
      line(h + 1.12, 0.626, h + 1.147, 0.613, STEEL, 0.09, 2.3);
      line(h + 1.147, 0, h + 1.147, 0.613, STEEL);
    } else {
      line(h - 0.021, top - 0.033, h, top - 0.009, STEEL, -0.47, -5.4);
      line(0.12, base - 0.02, h - 0.021, top - 0.033, STEEL);
      line(0.12, 0, 0.12, base - 0.02, STEEL);
    }
  } else if (id === 1 || id === 2 || id === 5) {
    const thick = shape === 'tall' ? 0.03 : shape === 'cup' ? 0.048 : 0.041;
    line(0.026, 0, 0.026, base - 0.138, BASE);
    line(0.002, base - 0.05, 0.026, base - 0.138, BASE, 0.6, 4.5);
    line(0.002, base - 0.05, 0.034, base - 0.008, BASE, -4, -0.63);
    line(0.034, base - 0.008, 0.067, base, BASE, -0.63, -0.031);
    if (shape === 'cup') {
      // Lightly tapered sides, a pair of moulded bands and a rolled plastic lip.
      line(0.067, base, 0.245, base + 0.016, WALL);
      line(0.245, base + 0.016, 0.271, base + 0.035, LIP);
      line(0.271, base + 0.035, 0.308, base + 0.023, WALL);
      line(0.308, base + 0.023, h - 0.324, top - 0.056, WALL);
      line(h - 0.324, top - 0.056, h - 0.29, top - 0.036, LIP);
      line(h - 0.29, top - 0.036, h - 0.25, top - 0.051, WALL);
      line(h - 0.25, top - 0.051, h - 0.068, top - 0.03, WALL);
      line(h - 0.068, top - 0.03, h - 0.021, top, LIP, -1.6, 0.03);
    } else line(0.067, base, h - 0.021, top, WALL);
    rim(thick);
    line(floor, 0, floor, base - 0.084, INNER);
    line(floor, base - 0.084, floor + 0.019, base - 0.045, INNER, -3.4, -0.74);
    line(floor + 0.019, base - 0.045, floor + 0.06, base - 0.028, INNER, -0.74, -0.03);
    line(floor + 0.06, base - 0.028, h - 0.021, top - thick, INNER);
  } else {
    line(0.008, 0, 0.008, base - 0.018, BASE);
    line(0.008, base - 0.018, 0.027, base, BASE, -2.4, -0.15);
    line(0.027, base, 0.055, base - 0.03, BASE, 0.11, 4);
    line(0.055, base - 0.03, 0.073, 0.26, STEM, 8.5, 4.1);
    line(0.073, 0.26, 0.139, 0.095, STEM, 4.1, 1.2);
    line(0.139, 0.095, 0.22, 0.054, STEM, 1.2, 0.03);
    line(0.22, 0.054, floor - 0.238, 0.052, STEM, 0.04, -0.05);
    line(floor - 0.238, 0.052, floor - 0.121, 0.079, STEM, -0.03, -0.62);
    if (shape === 'martini') {
      line(floor - 0.121, 0.079, floor - 0.049, 0.129, WALL, -0.62, -0.9);
      line(floor - 0.049, 0.129, h - 0.021, top, WALL);
      line(floor, 0, floor, 0.106, INNER);
      line(floor, 0.106, h - 0.021, top - 0.032, INNER);
    } else {
      const outside =
        shape === 'wine'
          ? [
              [floor - 0.121, 0.079, -0.62],
              [floor - 0.032, 0.311, -3],
              [1.26, 0.695, -1.24],
              [1.55, 0.9, -0.426],
              [1.96, 0.961, -0.004],
              [2.4, 0.912, 0.225],
              [h - 0.021, top, 0.34],
            ]
          : [
              [floor - 0.121, 0.079, -0.62],
              [1.29, 0.346, -1.8],
              [1.54, 0.475, -0.14],
              [1.81, 0.526, -0.68],
              [1.998, 0.903, -2.55],
              [2.19, 1.162, -0.8],
              [h - 0.021, top, 0.08],
            ];
      for (let i = 1; i < outside.length; i++) {
        const [ya, ra, na] = outside[i - 1],
          [yb, rb, nb] = outside[i];
        line(ya, ra, yb, rb, WALL, na, nb);
        const fa = i === 1 ? floor : Math.min(h - 0.03, ya + 0.044),
          fb = i === outside.length - 1 ? h - 0.021 : yb + 0.044;
        line(fa, i === 1 ? 0 : ra - 0.03, fb, rb - 0.03, INNER, na, nb);
      }
    }
    rim(shape === 'martini' ? 0.032 : 0.03);
  }
  return { id, h, base, floor, top, pairs, faces };
}

export function liquidFor(shape, vessel, scene, recipe) {
  const { h, floor } = vessel;
  const fraction = Math.min(1, scene.ml / scene.total);
  const displacement = scene.ice
    ? Math.min(1, scene.ice / ({ large: 1, crushed: 3 }[scene.iceVariant] || 5))
    : 0;
  let fill = fraction * (0.545 + 0.263 * displacement) + displacement * 0.08 * Math.min(1, fraction * 6);
  if (shape === 'cup') fill *= 0.932 * Math.min(1, scene.total / 180 + 0.12);
  if (shape === 'shaker') fill = scene.ml / 350 + displacement * 0.19;
  if (shape === 'mixing') fill = scene.ml / 310 + displacement * 0.54;
  if (shape === 'martini') fill = Math.cbrt(fraction) * 0.856;
  if (shape === 'margarita') fill = Math.pow(fraction, 0.42) * 0.855;
  if (shape === 'wine') fill = Math.pow(fraction, 0.79) * 0.824;
  const level = floor + (h - floor) * Math.min(0.91, fill);
  const dark = recipe.id === 'espresso-martini';
  const foam = scene.foam && scene.ml ? Math.min(dark ? 0.078 : 0.138, (level - floor) * 0.51) : 0;
  return [
    level,
    recipe.density ??
      (dark ? 2.34 : recipe.id === 'whisky-sour' ? 0.84 : recipe.id === 'margarita' ? 0.36 : 0.013),
    foam,
    scene.fizz ? 1 : 0,
  ];
}

function basis(x, y, z) {
  const a = Math.cos(x),
    b = Math.sin(x),
    c = Math.cos(y),
    d = Math.sin(y),
    e = Math.cos(z),
    f = Math.sin(z);
  return [
    c * e,
    a * f + b * d * e,
    b * f - a * d * e,
    -c * f,
    a * e - b * d * f,
    b * e + a * d * f,
    d,
    -b * c,
    a * c,
  ];
}
const stacks = {
  cup: [
    [-0.224, 0.51, 0.025, 0.331],
    [0.262, 0.896, -0.09, 0.323],
    [-0.235, 1.287, 0.12, 0.35],
    [0.249, 1.658, 0.02, 0.338],
    [-0.182, 2.048, -0.18, 0.336],
  ],
  tall: [
    [-0.18, 0.61, 0.03, 0.343],
    [0.24, 1.065, -0.038, 0.318],
    [-0.195, 1.52, 0.072, 0.32],
    [0.225, 1.938, 0.009, 0.315],
    [-0.15, 2.326, -0.113, 0.297],
  ],
  wine: [
    [0, 1.53, 0, 0.306],
    [0.437, 1.83, 0.096, 0.294],
    [-0.41, 1.805, 0.09, 0.317],
    [-0.144, 2.2, -0.23, 0.32],
    [0.261, 2.307, 0.21, 0.32],
  ],
  martini: [
    [0.006, 1.958, 0.03, 0.221],
    [-0.484, 2.408, 0.03, 0.276],
    [0.391, 2.405, -0.123, 0.308],
  ],
  mixing: [
    [-0.273, 0.68, 0.019, 0.375],
    [0.401, 0.974, -0.038, 0.322],
    [-0.225, 1.424, 0.107, 0.355],
    [0.24, 1.88, -0.088, 0.354],
  ],
  shaker: [
    [0.021, 0.546, 0.032, 0.332],
    [0.23, 1.163, -0.051, 0.333],
    [-0.245, 1.741, 0.109, 0.31],
  ],
};
export function iceFor(shape, scene, angle, drops = [], waiting = null) {
  const blocks = [],
    frames = [];
  const crushed = scene.iceVariant === 'crushed';
  const count = scene.ice * (crushed ? 4 : 1);
  const large = scene.iceVariant === 'large';
  const amount = scene.ml / scene.total;
  const lift = large ? 0.047 * amount : shape === 'tall' ? 0.029 * amount : 0;
  for (let i = 0; i < count; i++) {
    const [x, y, z, size] = large
      ? [0.002, 0.855, 0.012, 0.552]
      : crushed
        ? [
            ((i % 2) - 0.5) * 0.577,
            0.392 + Math.floor(i / 2) * 0.345,
            ((i % 3) - 1) * 0.125,
            0.186 + Math.sin(i * 13.5) * 0.033,
          ]
        : stacks[shape]?.[i] || [0, 0.56 + i * 0.39, 0, 0.273];
    const rise = drops[crushed ? Math.floor(i / 4) : i] || 0;
    const turn = i * 5.1 + angle;
    blocks.push(
      x * Math.cos(angle) + z * Math.sin(angle),
      y + lift + rise,
      -x * Math.sin(angle) + z * Math.cos(angle),
      size,
    );
    frames.push(
      ...basis(
        (large ? 0.064 : 0.174) + Math.sin(i * 4) * 0.226 + rise * 0.16,
        (large ? 0.415 : 0.518) + turn,
        (large ? -0.042 : 0.214) + Math.sin(i * 6.92) * -0.515,
      ),
    );
  }
  if (waiting) {
    blocks.push(...waiting);
    frames.push(...basis(0.157, 0.49, -0.196));
  }
  return [blocks, frames];
}
