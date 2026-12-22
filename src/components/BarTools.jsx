import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Check,
  CircleDot,
  Citrus,
  Droplets,
  Hand,
  Leaf,
  Wine,
  RotateCw,
  Snowflake,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Garnish } from './BarScene';

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const tau = Math.PI * 2;

export function SoundSwitch({ audio, compact = false }) {
  const Icon = audio.enabled ? Volume2 : VolumeX;
  const label = !audio.supported ? '音效不可用' : audio.enabled ? '关闭声音' : '打开声音';
  return (
    <button
      type="button"
      className={compact ? 'bar-sound studio-icon' : 'bar-sound'}
      title={label}
      aria-pressed={audio.enabled}
      aria-label="调酒音效"
      disabled={!audio.supported}
      onClick={audio.toggle}
    >
      <Icon size={compact ? 20 : 17} strokeWidth={1.7} />
      {!compact && (!audio.supported ? '音效不可用' : audio.enabled ? '声音开' : '已静音')}
    </button>
  );
}

// A continuous pour depends on elapsed time and tilt. All other progress comes
// from individual taps, angular travel or an actual change of direction.
export function useBarAction(action, audio, overIce, onComplete) {
  const [value, setValue] = useState(0);
  const [active, setActive] = useState(false);
  const [shift, setShift] = useState(0);
  const [axis, setAxis] = useState('x');
  const [orbit, setOrbit] = useState(0);
  const [clockwise, setClockwise] = useState(true);
  const [force, setForce] = useState(1);
  const [done, setDone] = useState(false);
  const progress = useRef(0);
  const locked = useRef(false);
  const drag = useRef(null);
  const running = useRef(false);
  const frame = useRef();
  const timer = useRef();
  const spring = useRef();
  const lastDirection = useRef(0);
  const speed = useRef(1);
  const lastPourTime = useRef(0);
  const kind = action?.kind;
  const target = action?.target || 1;
  const pour = ['pour', 'fizz', 'strain'].includes(kind);
  const circle = ['stir', 'rim'].includes(kind);
  const gesture = circle || kind === 'shake' || kind === 'lift';
  const flowRate = kind === 'strain' ? 1 / 1.85 : action?.rate;

  const end = () => {
    drag.current = null;
    if (running.current) {
      running.current = false;
      cancelAnimationFrame(frame.current);
      audio.stopPour();
    }
    setShift(0);
    setActive(false);
  };

  useEffect(() => {
    const onHidden = () => {
      if (document.hidden) end();
    };
    window.addEventListener('blur', end);
    document.addEventListener('visibilitychange', onHidden);
    return () => {
      window.removeEventListener('blur', end);
      document.removeEventListener('visibilitychange', onHidden);
      clearTimeout(timer.current);
      clearTimeout(spring.current);
      cancelAnimationFrame(frame.current);
      if (running.current) audio.stopPour();
    };
  }, []);

  const update = (n) => {
    if (locked.current || !action) return;
    const next = clamp(n, 0, target);
    progress.current = next;
    setValue(next);
    if (next < target) return;
    locked.current = true;
    if (running.current) {
      running.current = false;
      cancelAnimationFrame(frame.current);
      audio.stopPour(true);
    }
    setActive(false);
    setDone(true);
    timer.current = setTimeout(onComplete, ['garnish', 'drops', 'express', 'discard'].includes(kind) ? 620 : 420);
  };

  // Charge elapsed time at the previous tilt before accepting a new one.
  // The measured dose must not depend on the browser's frame rate.
  const measurePour = () => {
    if (!running.current || document.hidden) return;
    const now = performance.now();
    const elapsed = now - lastPourTime.current;
    lastPourTime.current = now;
    update(progress.current + (flowRate * speed.current * elapsed) / 1000);
  };

  const startPour = () => {
    if (running.current || locked.current) return;
    running.current = true;
    speed.current = 1;
    setForce(1);
    setActive(true);
    lastPourTime.current = performance.now();
    audio.startPour(kind, overIce);
    const tick = () => {
      measurePour();
      if (running.current) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const turn = (turns, pointerAngle) => {
    setOrbit((angle) => pointerAngle ?? angle + turns * tau);
    setClockwise(turns > 0);
    const previous = progress.current;
    const next = previous + Math.abs(turns);
    if (Math.floor((next + 1e-5) * 4) > Math.floor((previous + 1e-5) * 4)) {
      audio.play(kind === 'rim' ? 'grain' : 'clink', { pan: Math.cos(pointerAngle ?? next * tau) * 0.38 });
    }
    update(target - next < 0.009 ? target : next);
  };

  const stroke = (direction, force = 1) => {
    if (locked.current) return;
    audio.play('shake', { dry: action.dry, pan: direction * 0.48, force });
    lastDirection.current = direction;
    update(progress.current + 1);
  };

  const tap = () => {
    if (locked.current || !action) return;
    if (pour) {
      startPour();
      return;
    }
    if (circle) {
      turn(0.25);
      return;
    }
    if (kind === 'shake') {
      const direction = -(lastDirection.current || -1);
      setShift(direction * 47);
      clearTimeout(spring.current);
      spring.current = setTimeout(() => setShift(0), 145);
      stroke(direction);
      return;
    }
    const next = progress.current + 1;
    const sound = kind === 'chill' ? 'ice' : kind === 'lift' ? 'clink' : kind;
    audio.play(sound, { tin: action.vessel === 'shaker', crushed: action.iceVariant === 'crushed', index: next });
    update(next);
  };

  const point = (e, rect) => {
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    return Math.hypot(x, y) < Math.min(rect.height, rect.width) * 0.06 ? null : Math.atan2(y, x);
  };
  const down = (event) => {
    if (locked.current || drag.current || !event.isPrimary || event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      id: event.pointerId,
      rect,
      angle: point(event, rect),
      x: event.clientX,
      y: event.clientY,
      start: progress.current,
      direction: 0,
      time: event.timeStamp,
    };
    if (circle && drag.current.angle !== null) setOrbit(drag.current.angle);
    if (pour) startPour();
    else {
      audio.unlock();
      setActive(true);
    }
  };
  const move = (event) => {
    const pointer = drag.current;
    if (!pointer || pointer.id !== event.pointerId || locked.current) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (pour) {
      measurePour();
      if (!running.current) return;
      const next = clamp(1 + dy / 105 + dx / 185, 0.32, 1.63);
      speed.current = next;
      setForce(next);
      audio.intensity(next);
    } else if (circle) {
      const angle = point(event, pointer.rect);
      if (angle !== null && pointer.angle !== null) {
        const diff = angle - pointer.angle;
        const delta = Math.atan2(Math.sin(diff), Math.cos(diff));
        // Unwrap the angle at ±π. Keep the spoon under the hand, in either direction.
        if (Math.abs(delta) < 2.1 && Math.abs(delta) > 0.001) turn(delta / tau, angle);
      }
      pointer.angle = angle;
    } else if (kind === 'lift') {
      const next = pointer.start - dy / Math.min(112, pointer.rect.height * 0.32);
      if (next >= 1) audio.play('clink');
      update(Math.max(progress.current, next));
    } else if (kind === 'shake') {
      const threshold = clamp(pointer.rect.width * 0.105, 25, 45);
      if (!pointer.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 9) {
        pointer.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
        setAxis(pointer.axis);
        pointer.edge = pointer.axis === 'x' ? pointer.x : pointer.y;
      }
      if (!pointer.axis) return;
      const pos = pointer.axis === 'x' ? event.clientX : event.clientY;
      const delta = pos - pointer.edge;
      const dir = Math.sign(delta);
      setShift(clamp((pointer.axis === 'x' ? dx : dy) * 0.92, -66, 66));
      if (dir === pointer.direction) pointer.edge = pos;
      else if (Math.abs(delta) >= threshold) {
        const intensity = clamp(180 / Math.max(1, event.timeStamp - pointer.time), 0.69, 1.12);
        pointer.direction = dir;
        pointer.edge = pos;
        pointer.time = event.timeStamp;
        stroke(dir, intensity);
      }
    }
  };
  const release = (event) => {
    const pointer = drag.current;
    if (pointer?.id !== event.pointerId) return;
    if (pour && running.current && event.type === 'pointerup') {
      measurePour();
      if (progress.current - pointer.start < 0.1) update(pointer.start + 0.1);
    }
    end();
  };
  const key = (event) => {
    const { key } = event;
    const press = [' ', 'Enter'].includes(key);
    const arrow = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key);
    if (locked.current || !(press || (gesture && arrow))) return;
    event.preventDefault();
    if (event.repeat) return;
    if (press) tap();
    else if (circle) turn(key === 'ArrowLeft' ? -0.25 : 0.25);
    else if (kind === 'lift' && key === 'ArrowUp') tap();
    else if (kind === 'shake') {
      const direction = key === 'ArrowLeft' || key === 'ArrowDown' ? -1 : 1;
      if (lastDirection.current !== direction) {
        setShift(direction * 42);
        stroke(direction);
      }
    }
  };
  const binding = {
    onPointerDown: down,
    onPointerMove: move,
    onPointerUp: release,
    onPointerCancel: release,
    onLostPointerCapture: release,
    onClick: (event) => {
      // Some assistive technologies send only a synthesized click.
      if (event.detail !== 0 || event.nativeEvent.pointerType) return;
      if (pour && running.current) end();
      else tap();
    },
    onKeyDown: key,
    onKeyUp: (e) => {
      if ([' ', 'Enter'].includes(e.key) || e.key.startsWith('Arrow')) {
        e.preventDefault();
        end();
      }
    },
    onBlur: () => {
      if (!drag.current) end();
    },
    onContextMenu: (e) => e.preventDefault(),
  };
  return {
    value,
    active,
    done,
    shift,
    axis,
    force,
    orbit,
    clockwise,
    pour,
    gesture,
    unlock: audio.unlock,
    stageProps: pour || gesture ? binding : { onClick: tap },
    controlProps: pour ? binding : { onClick: tap },
    tap,
  };
}

export function instructions(action) {
  switch (action.kind) {
    case 'cup':
      return [Hand, '揭开杯盖', '点一下冰杯，揭开杯盖'];
    case 'ice':
    case 'chill':
      return [
        Snowflake,
        action.iceVariant === 'crushed' ? '加一勺碎冰' : '放一块冰',
        action.vessel === 'shaker' ? '点摇壶加冰' : '点杯子加冰',
        action.iceVariant === 'crushed' ? '份' : '块',
      ];
    case 'discard':
      return [Droplets, '倒空酒杯', '点一下倒掉冰和水'];
    case 'pour':
    case 'fizz':
      return [Wine, '按住倒入', '按住倾倒 · 上滑减速', 'ml'];
    case 'strain':
      return [Droplets, '按住滤入杯中', '按住过滤 · 松手暂停', '%'];
    case 'stir':
      return [RotateCw, '点按转 ¼ 圈', '按住杯子，沿杯壁画圈', '圈'];
    case 'rim':
      return [RotateCw, '点按转 ¼ 圈', '按住画圈，滚上盐边', '圈'];
    case 'shake':
      return [ArrowLeftRight, '点按摇一下', '按住摇壶，左右来回摇', '次'];
    case 'lift':
      return [ArrowUp, '点按提起吧勺', '按住吧勺，慢慢向上提', '%'];
    case 'muddle':
      return [ArrowDown, '向下轻压', '点捣棒压糖', '次'];
    case 'mint':
      return [Leaf, '轻拍薄荷入杯', '点一下拍醒薄荷'];
    case 'express':
      return [Citrus, '轻拧橙皮', '点橙皮挤出精油'];
    case 'drops':
      return [CircleDot, '点一滴苦精', '轻点酒面', '滴'];
    default:
      return [Hand, '放入' + action.garnishName, '拖到杯口或点一下'];
  }
}

export function useGarnishDrag(action, motion, stageRef) {
  const [dragging, setDragging] = useState(null);
  const origin = useRef(null);
  const blockClick = useRef(false);
  const dropZone = (e) => {
    const rect = stageRef.current?.getBoundingClientRect();
    return (
      rect &&
      e.clientX >= rect.left + rect.width * 0.16 &&
      e.clientX < rect.right - rect.width * 0.16 &&
      e.clientY > rect.top + rect.height * 0.1 &&
      e.clientY < rect.bottom - rect.height * 0.08
    );
  };
  const reset = () => {
    stageRef.current?.classList.remove('garnish-target');
    origin.current = null;
    setDragging(null);
  };
  const dragHandlers =
    action?.kind === 'garnish'
      ? {
          onPointerDown: (e) => {
            if (!e.isPrimary || e.button !== 0 || motion.done) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            motion.unlock();
            origin.current = { x: e.clientX, y: e.clientY };
            blockClick.current = false;
          },
          onPointerMove: (e) => {
            if (!origin.current || !e.isPrimary) return;
            if (Math.hypot(e.clientX - origin.current.x, e.clientY - origin.current.y) < 6 && !blockClick.current)
              return;
            blockClick.current = true;
            setDragging({ left: e.clientX, top: e.clientY });
            stageRef.current?.classList.toggle('garnish-target', Boolean(dropZone(e)));
          },
          onPointerUp: (e) => {
            if (!origin.current) return;
            if (blockClick.current && dropZone(e)) motion.tap();
            reset();
          },
          onClick: (e) => {
            if (!blockClick.current || !e.detail) motion.tap();
          },
          onPointerCancel: reset,
          onLostPointerCapture: reset,
          onContextMenu: (e) => e.preventDefault(),
        }
      : null;
  return { dragging, dragHandlers };
}

export function ActionButton({ action, motion, fallback, recipe, controlRef }) {
  const [Icon, text] = instructions(action);
  const { done, active, controlProps, gesture, pour } = motion;
  const garnish = action.kind === 'garnish';
  const { dragging, dragHandlers } = motion;
  const token = (
    <svg viewBox="-56 -57 112 101" aria-hidden="true">
      <Garnish drinkId={recipe.id} />
    </svg>
  );
  return (
    <>
      <button
        ref={controlRef}
        type="button"
        {...(dragHandlers || controlProps)}
        disabled={done}
        className={`bar-button ${pour ? 'pour-button' : ''} ${gesture ? 'gesture-assist' : ''} ${garnish ? 'garnish-piece' : ''} ${active && pour ? 'engaged' : ''} ${done ? 'settled' : ''}`}
      >
        {done ? <Check size={20} /> : <Icon size={20} strokeWidth={1.7} />}
        {done ? '完成' : active && pour ? '松手暂停' : garnish ? '放入杯中' : text}
      </button>
      {fallback &&
        dragging &&
        createPortal(
          <div className="garnish-drag" style={dragging}>
            {token}
          </div>,
          document.body,
        )}
    </>
  );
}
