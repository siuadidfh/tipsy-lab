import optics from './optics.glsl?raw';
import tools from './tools.glsl?raw';
import finish from './finish.glsl?raw';
import garnishes from './garnishes.glsl?raw';
const fragment = optics
  .replace('// TOOL_CODE', tools)
  .replace('// TEXTURE_CODE', finish)
  .replace('// FRUIT_CODE', garnishes);
import { shapeFor, vesselProfile, liquidFor, iceFor } from './vessels';

const vertex = `#version 300 es
void main() {
  vec2 v = vec2((gl_VertexID<<1)&2, gl_VertexID&2);
  gl_Position = vec4(2.0 * v - 1.0, 0, 1);
}`;
const rgb = (color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255);
const clear = new Set(['金酒', '干金酒', '白朗姆酒', '伏特加', '银标龙舌兰', '君度橙酒', '苏打水', '汤力水']);
const fruitTypes = {
  negroni: 1,
  'old-fashioned': 1,
  'gin-tonic': 2,
  margarita: 2,
  'aperol-spritz': 3,
  'espresso-martini': 4,
  'dry-martini': 5,
  mojito: 6,
};
const hue = (color) => {
  const [r, g, b] = rgb(color);
  if (b >= 0.92 && r < 0.94 && g > 0.87) return [0.961, 0.986, 0.997];
  return [r, g, b];
};

function compile(gl, type, code) {
  const s = gl.createShader(type);
  gl.shaderSource(s, code);
  gl.compileShader(s);
  return s;
}

export function createRenderer(canvas) {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    depth: false,
    powerPreference: 'low-power',
  });
  if (!gl) return null;
  const program = gl.createProgram();
  const vs = compile(gl, gl.VERTEX_SHADER, vertex),
    fs = compile(gl, gl.FRAGMENT_SHADER, fragment);
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getShaderInfoLog(fs) + gl.getShaderInfoLog(vs) + gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    throw Error(log);
  }
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  gl.useProgram(program);
  const uniforms = {};
  for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
    const { name } = gl.getActiveUniform(program, i);
    uniforms[name.split('[')[0]] = gl.getUniformLocation(program, name);
  }
  let seed = 4217;
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  const pixels = Uint8Array.from({ length: 256 * 256 * 4 }, () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed >>> 24;
  });
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const u = uniforms;
  function draw(state, layout, now = 0, fx = {}) {
    const { recipe, scene, action, shift = 0, orbit = 0, active, value = 0, force = 1, done } = state;
    const { width, height, x, y, unit } = layout;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    const kind = action?.kind;
    const shape = shapeFor(recipe, scene);
    const shaker = kind === 'shake',
      stir = kind === 'stir';
    const v = vesselProfile(shape, shaker);
    const water = liquidFor(shape, v, scene, recipe);
    const age = fx.sinceHit ?? 1;
    const vertical = state.axis === 'y';
    const discard = kind === 'discard' && done ? Math.sin(Math.PI * Math.min(1, age / 0.603)) : 0;
    const tilt = shaker ? shift / 275 - 0.204 : discard * 1.68;
    const waiting =
      (kind === 'ice' || kind === 'chill') && !done && (age > 0.181 || !scene.ice)
        ? [
            0.034,
            v.h + (action.iceVariant === 'large' ? 0.764 : 0.546),
            0,
            action.iceVariant === 'large' ? 0.498 : 0.311,
          ]
        : null;
    const restingAngle = recipe.store
      ? (Array.from(recipe.id).reduce((n, c) => (n * 17 + c.charCodeAt(0)) % 360, 0) * Math.PI) / 180
      : 0;
    const [blocks, rotations] = iceFor(
      shape,
      scene,
      restingAngle + (fx.iceAngle ?? (stir ? orbit : 0)),
      fx.drops,
      waiting,
    );
    gl.uniform2f(u.resolution, width, height);
    gl.uniform3f(u.framing, x, height - y, unit);
    gl.uniform1f(u.clockTime, now);
    gl.uniform4f(u.bowl, v.h, v.base, v.floor, v.top);
    gl.uniform1i(u.vessel, v.id);
    gl.uniform3f(
      u.pose,
      shaker && !vertical ? shift * 0.009 : 0,
      shaker ? 0.282 + (vertical ? -shift * 0.004 : Math.abs(shift) * 0.0016) : 0.12 * discard,
      tilt,
    );
    let liquidHue = hue(scene.color);
    if (recipe.id === 'negroni' && scene.ml > 30) {
      const concentration = 1 - Math.exp(-(scene.ml - 30) * 0.153);
      liquidHue = [0.948, 0.945 - 0.727 * concentration, 0.98 - 0.914 * concentration];
    }
    gl.uniform3fv(u.tint, liquidHue);
    gl.uniform4fv(u.water, water);
    gl.uniform4f(
      u.styling,
      kind === 'cup' ? (done ? Math.max(0, 1 - age / 0.28) : 1) : 0,
      scene.sunrise || 0,
      recipe.fruit === 'lemon' ? 1 : 0,
      action?.ingredient?.can ? 1 : 0,
    );
    gl.uniform4f(u.motion, fx.slope || 0, stir && active ? 1 : 0, active ? 1 : 0, scene.rim || 0);
    const progress = value / (action?.target || 1);
    const flow = fx.flow ?? (active ? force : 0);
    const mode =
      {
        pour: action?.bottled ? 2 : 1,
        fizz: 2,
        strain: action?.source === 'mixing' ? 4 : 3,
        stir: 5,
        lift: 5,
        muddle: 6,
        drops: 7,
        express: 8,
        mint: 9,
        shake: 10,
        discard: 11,
      }[kind] || 0;
    const angle = fx.angle ?? (active ? 1.28 + progress * 0.56 + force * 0.045 : 0.675 + progress * 0.32);
    let toolAngle = angle;
    const handle = [0.18, v.h + 0.49, 0.025];
    if (mode === 1) {
      handle[0] = 0.141 + 0.224 * Math.max(0, 1.42 - angle);
      handle[1] += 0.162 - 0.23 * Math.max(0, angle - 1.37);
    }
    if (mode === 2) {
      toolAngle = active ? 2.012 : 1.67;
      handle[0] = -0.32;
      handle[1] -= 0.133;
    }
    if (mode === 3 || mode === 4) {
      handle[0] = 0.099;
      handle[1] = v.h + (mode === 3 ? 0.739 : 0.445);
      toolAngle = active ? 1.66 + 0.478 * progress : 1.385;
    }
    if (mode === 5) {
      handle[0] = (v.top - 0.24) * Math.cos(orbit);
      handle[1] = v.floor + 0.215 + (kind === 'lift' ? value * 0.684 : 0);
      handle[2] = (v.top - 0.24) * Math.sin(orbit);
      toolAngle = -0.07 * Math.cos(orbit);
    }
    if (mode === 6) {
      handle[0] = 0;
      handle[1] = v.floor + 0.342 - 0.2 * progress - (fx.press || 0);
      toolAngle = -0.185;
    }
    const inFlight = mode === 7 && value > 0 && age < 0.146;
    if (mode === 7) {
      handle[0] = scene.drops - (inFlight ? 1 : 0) === 0 ? -0.122 : 0.115;
      handle[1] = v.h + 0.395;
      toolAngle = 2.671;
    }
    gl.uniform4f(u.gear, done && (mode < 5 || (mode === 7 && !inFlight)) ? 0 : mode, toolAngle, flow, progress);
    gl.uniform3fv(u.origin, handle);
    gl.uniform3fv(
      u.jet,
      clear.has(action?.ingredient?.name) ? [0.919, 0.955, 0.99] : hue(scene.streamColor || scene.color),
    );
    const chill = scene.ice
      ? Math.min(1, scene.ice * 0.24 + 0.36)
      : (v.id === 3 || v.id === 7) && water[0] > v.floor
        ? 0.54
        : 0;
    const fruit =
      kind === 'mint' && !scene.mint
        ? 6
        : scene.garnish || kind === 'garnish' || kind === 'express'
          ? fruitTypes[recipe.id] || { orange: 3, lime: 2, lemon: 2 }[recipe.fruit] || 0
          : 0;
    const above =
      kind === 'express'
        ? 0.806
        : kind === 'mint'
          ? 0.2
          : fruit === 4 || fruit === 5
            ? 0.72
            : fruit === 6
              ? 0.268
              : 0.486;
    const rise =
      kind === 'express' || kind === 'mint'
        ? above
        : kind === 'garnish'
          ? above * (1 - Math.min(1, age / 0.243) ** 2 * Number(scene.garnish))
          : 0;
    gl.uniform1i(
      u.fruitMask,
      scene.fruitIds?.reduce((mask, name) => mask | ({ lime: 1, 'orange-slice': 2, mint: 4 }[name] || 0), 0) ||
        0,
    );
    gl.uniform4f(
      u.detail,
      chill,
      scene.iceVariant === 'crushed' ? 1 : 0,
      fruit,
      (scene.drops || 0) - (inFlight ? 1 : 0),
    );
    gl.uniform4f(
      u.garnish,
      scene.mint ? 1 : 0,
      rise,
      kind === 'express' && done ? Math.min(1, age / 0.51) : 0,
      mode === 7 ? (inFlight ? 1 - (age / 0.146) ** 2 : done ? 0 : 1) : 0,
    );
    if (state.dragging) {
      const dx = ((state.dragging.left - layout.left) * layout.scale - x) / unit;
      const dy = (y - (state.dragging.top - layout.top) * layout.scale) / unit + 1.66;
      const offsetX = [0, 0.122, -0.83 * v.top, 0.36, 0, 0.114, 0.112][fruit];
      const offsetY = [
        0,
        water[0] + 0.126,
        v.h + 0.012,
        water[0] - 0.071,
        water[0] + 0.029,
        water[0] - 0.094,
        v.h + 0.14,
      ][fruit];
      gl.uniform2f(u.dragOffset, dx - offsetX, dy - offsetY - rise);
    } else gl.uniform2f(u.dragOffset, 0, 0);
    gl.uniform1i(u.segments, v.pairs.length / 4);
    gl.uniform4fv(u.profile, v.pairs);
    gl.uniform3fv(u.surface, v.faces);
    gl.uniform1i(u.cubeCount, blocks.length / 4);
    if (blocks.length) {
      gl.uniform4fv(u.cubes, blocks);
      gl.uniformMatrix3fv(u.axes, false, rotations);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return {
    draw,
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  };
}
