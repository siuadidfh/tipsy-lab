import { createRenderer } from './render';
import { shapeFor, vesselProfile } from './vessels';

const bounded = (x) => Math.max(0, Math.min(1, x));
const ease = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

// One context spans the entire recipe. Replacing a step never replaces the
// canvas or the simulation clock. Only motion, effervescence and changes draw.
export function attachStudio(host, setFallback) {
  const canvas = document.createElement('canvas');
  canvas.className = 'studio-canvas bar-art';
  canvas.setAttribute('aria-hidden', 'true');
  host.prepend(canvas);
  let gpu;
  try {
    gpu = createRenderer(canvas);
  } catch (e) {
    console.warn('调酒台使用兼容绘图模式', e);
  }
  if (!gpu) {
    canvas.remove();
    setFallback(true);
    return null;
  }
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let state,
    frame = 0,
    current,
    lastTime = 0,
    lastChange = 0,
    lastDraw = 0,
    dead = false,
    hidden = false;
  let layout,
    stage,
    flow = 0,
    thrust = 0,
    pressTime = -1,
    impulse = 0,
    interrupted = false;
  let actionTime = 0,
    lastHit = 0,
    zoom = 0,
    room = 0;
  let customPour;
  let dropTimes = [],
    shape,
    lastAngle = 0,
    iceAngle = 0,
    iceSpin = 0,
    slope = 0;
  const request = () => {
    if (!dead && !frame && !document.hidden && !hidden && !interrupted) frame = requestAnimationFrame(render);
  };
  const resize = () => {
    layout = null;
    request();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  function measure() {
    const parent = host.getBoundingClientRect(),
      zone = stage.getBoundingClientRect();
    const scale = Math.max(
      0.6,
      Math.min(2, Math.max(devicePixelRatio, 1.35), Math.sqrt(2480000 / (parent.width * parent.height))),
    );
    const width = Math.round(parent.width * scale),
      height = Math.round(parent.height * scale);
    const x = (zone.x - parent.x + zone.width * 0.5) * scale;
    const y = (zone.y - parent.y + zone.height * 0.54) * scale;
    const unit = Math.min(zone.height * 0.215, zone.width * 0.253) * scale;
    const header = host.querySelector('.studio-header')?.getBoundingClientRect();
    const ceiling =
      Math.max(zone.y - parent.y + zone.height * 0.024, header ? header.bottom - parent.top + 14 : 0) * scale;
    return { width, height, x, y, unit, ceiling, scale, left: parent.left, top: parent.top };
  }
  function render(time) {
    frame = 0;
    if (!state || !stage || dead || document.hidden || interrupted) return;
    const now = time * 0.001;
    const dt = Math.max(0.001, Math.min(0.055, now - lastTime));
    lastTime = now;
    const { action, active, force = 1, done, scene, shift = 0, value = 0 } = state;
    const kind = action?.kind;
    const pouring = ['pour', 'strain', 'fizz'].includes(kind);
    const smooth = !reduced.matches;
    const elapsed = Math.max(0, now - lastChange);
    if (!layout) layout = measure();
    if (!layout.width || !layout.height) return;
    if (smooth && !active && elapsed > 0.95 && scene.fizz && now - lastDraw < 1 / 25) {
      request();
      return;
    }
    const amount = active && pouring ? force : 0;
    flow = lerp(flow, amount, smooth ? 1 - Math.exp(-dt * 28) : 1);
    thrust = lerp(thrust, shift, smooth ? 1 - Math.exp(-dt * 24) : 1);
    iceAngle = lerp(iceAngle, iceSpin, smooth ? 1 - Math.exp(-dt * 16) : 1);
    const targetTilt = active && pouring ? -0.011 * force : 0;
    slope = lerp(slope, targetTilt, smooth ? 1 - Math.exp(-dt * 12) : 1);
    impulse *= Math.exp(-dt * 5.9);
    const drops = dropTimes.map(([t, height]) => {
      const f = Math.max(0, now - t);
      if (!smooth || f > 0.39) return 0;
      const fall = Math.sqrt((2 * height) / 96);
      if (f < fall) return height - 0.5 * 96 * f * f;
      return Math.abs(Math.sin((f - fall) * 29)) * Math.min(height * 0.14, 0.16) * Math.exp(-13 * (f - fall));
    });
    const strike = Math.max(0, now - pressTime);
    const press = smooth && strike < 0.25 ? Math.sin(strike * Math.PI * 4) * 0.124 : 0;
    const angle = lerp(
      0.675 + (value / (action?.target || 1)) * 0.32,
      1.28 + (value / (action?.target || 1)) * 0.56 + 0.06 * flow,
      ease(bounded(flow * 1.67)),
    );
    const sinceHit = smooth ? Math.max(0, now - lastHit) : 1;
    const phase = smooth ? Math.max(0, now - actionTime) : 1;
    const fx = {
      drops,
      slope: slope + impulse * Math.sin(elapsed * 27),
      press,
      angle,
      flow: flow > 0.015 ? flow : 0,
      iceAngle,
      elapsed,
      thrust,
      sinceHit,
      phase,
    };
    // A short push in after the last action leaves the drink centred and
    // brings the garnish into view without changing the hit area mid-gesture.
    zoom = action || (scene.custom && !scene.ready) ? 0 : ease(bounded(phase / 0.62));
    const rocks = shape === 'rocks';
    // Keep the highest point on the tilted bottle or shaker below the
    // toolbar. Anchor to the bar top so changing tools doesn't move the foot.
    let high = 1.95;
    if (kind === 'strain') high = current.h + (action.source === 'mixing' ? 0.71 : 1.06);
    if (kind === 'pour') high = current.h + 0.06;
    if (kind === 'fizz' || action?.bottled) high = current.h + 0.502;
    if (kind === 'shake' || kind === 'lift') high = 2.65;
    if (kind === 'garnish') high = shape === 'martini' ? 2.61 : 2.19;
    const bottom = layout.y + 1.88 * layout.unit;
    const available = Math.max((bottom - layout.ceiling) / (high + 1.88), layout.unit * 0.596);
    const target = Math.min(layout.unit, available);
    room =
      !room || !smooth || Math.abs(room - target) > layout.unit * 0.5
        ? target
        : lerp(room, target, 1 - Math.exp(-dt * 17));
    const camera = {
      ...layout,
      unit: room * (1 + zoom * (rocks ? 0.29 : 0.116)),
      y: bottom - 1.88 * room - zoom * layout.unit * (rocks ? 0.691 : shape === 'tall' ? 0.195 : 0.305),
    };
    let frameState = { ...state, shift: thrust };
    if (customPour && smooth && now < customPour.start + 0.594) {
      const t = bounded((now - customPour.start) / 0.594);
      frameState = {
        ...frameState,
        active: true,
        done: false,
        action: { kind: scene.carbonated ? 'fizz' : 'pour', target: 1, bottled: scene.last?.store, ingredient: scene.last },
        value: t,
        scene: { ...scene, ml: lerp(customPour.startMl, scene.ml, ease(t)) },
      };
      fx.flow = Math.sin(t * Math.PI);
      fx.angle = 1.371 + 0.408 * t;
    }
    gpu.draw(frameState, camera, smooth ? now : 0, fx);
    lastDraw = now;
    host.dataset.renderer = 'webgl2';
    if (
      smooth &&
      ((active && pouring) ||
        scene.fizz ||
        elapsed < 0.83 ||
        Math.abs(room - target) > 0.14 ||
        Math.abs(shift - thrust) > 0.03)
    )
      request();
  }
  const update = (next, el) => {
    const now = performance.now() * 0.001;
    if (el !== stage) {
      if (stage) observer.unobserve(stage);
      stage = el;
      layout = null;
      observer.observe(stage);
    }
    const vessel = shapeFor(next.recipe, next.scene);
    const same = state && shape === vessel && state.recipe.id === next.recipe.id;
    if (next.scene.custom) {
      if (next.scene.last !== state?.scene.last && next.scene.ml > state?.scene.ml) {
        customPour = { start: now, startMl: state.scene.ml };
      } else if (
        next.active ||
        next.value ||
        next.scene.ready ||
        next.scene.last !== state?.scene.last ||
        next.scene.ml !== state?.scene.ml
      ) {
        customPour = null;
      }
    }
    if (!same) {
      shape = vessel;
      current = vesselProfile(shape);
      iceSpin = iceAngle = impulse = slope = thrust = flow = 0;
      dropTimes = [];
    }
    if (next.action !== state?.action) {
      lastAngle = 0;
      flow = 0;
      actionTime = now;
      lastHit = -1;
    }
    if (next.value > 0 && next.value !== state?.value) lastHit = now;
    if (next.action?.kind === 'stir') {
      const delta = next.orbit - lastAngle;
      iceSpin -= Math.atan2(Math.sin(delta), Math.cos(delta)) * 0.76;
      lastAngle = next.orbit;
    }
    if (same && next.scene.ice > state.scene.ice && ['ice', 'chill'].includes(next.action?.kind)) {
      const n = next.scene.ice - 1;
      const stackHeight = next.action.iceVariant === 'large' ? 0.84 : current.floor + 0.47 + n * 0.45;
      dropTimes[n] = [now, Math.max(0.19, current.h + 0.545 - stackHeight)];
      impulse = 0.078;
    }
    if (next.scene.ice < dropTimes.length) dropTimes.length = next.scene.ice;
    if (next.value !== state?.value && next.action?.kind === 'muddle') pressTime = now;
    if (state?.active && !next.active) impulse = 0.035;
    state = next;
    lastChange = now;
    request();
  };
  const visibility = () => {
    if (!document.hidden) request();
  };
  const lost = (e) => {
    e.preventDefault();
    interrupted = true;
    host.dataset.renderer = 'svg';
    setFallback(true);
  };
  const restored = () => {
    gpu = createRenderer(canvas);
    if (!gpu) return;
    interrupted = false;
    setFallback(false);
    resize();
  };
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', restored);
  reduced.addEventListener('change', resize);
  document.addEventListener('visibilitychange', visibility);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    hidden = !entry.isIntersecting;
    if (!hidden) request();
  });
  visibilityObserver.observe(host);
  return {
    update,
    dispose() {
      dead = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibilityObserver.disconnect();
      reduced.removeEventListener('change', resize);
      document.removeEventListener('visibilitychange', visibility);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
      gpu.dispose();
      canvas.remove();
    },
  };
}
