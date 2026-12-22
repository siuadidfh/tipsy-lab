import assert from 'node:assert/strict';
import { setTimeout as wait } from 'node:timers/promises';

export const stepState = (page) =>
  page.evaluate(() => {
    const step = document.querySelector('.physical-step-copy');
    if (!step) return null;
    return {
      kind: step.dataset.stepKind,
      target: Number(step.dataset.stepTarget),
      index: Number(step.dataset.stepIndex),
      title: step.querySelector('h2').textContent,
      current: Number(document.querySelector('.measure-ticks')?.getAttribute('aria-valuenow') || '0'),
      dry: Boolean(step.dataset.dry),
    };
  });

export async function pointerAt(page, selector, touch) {
  const element = await page.waitForSelector(selector, { visible: true });
  const box = await element.boundingBox();
  assert.ok(box, 'Visible input ' + selector);
  const input = touch ? page.touchscreen : page.mouse;
  const x = Math.round(box.x + box.width / 2);
  const y = Math.round(box.y + box.height / 2);
  return {
    x,
    y,
    width: box.width,
    height: box.height,
    start: async (sx = x, sy = y) => {
      if (touch) return input.touchStart(sx, sy);
      await input.move(sx, sy);
      return input.down();
    },
    move: (mx, my) => (touch ? input.touchMove(Math.round(mx), Math.round(my)) : input.move(mx, my)),
    end: () => (touch ? input.touchEnd() : input.up()),
  };
}

export async function playStep(page, step, { mode = 'mouse', onPour, onGesture } = {}) {
  const { kind, target, index, current } = step;
  const touch = mode === 'touch';
  const keys = mode === 'keyboard';
  const click = (selector) => (touch ? page.tap(selector) : page.click(selector));
  const stage = '.bar-surface';
  const button = '.bar-action-row .bar-button';
  const tool = await pointerAt(page, stage, touch);
  const { x, y } = tool;
  const movement = ['stir', 'rim', 'shake', 'lift'].includes(kind);
  if (keys) await page.focus(movement ? stage : button);
  if (['pour', 'fizz', 'strain'].includes(kind)) {
    const pour = index % 2 ? await pointerAt(page, button, touch) : tool;
    if (keys) await page.keyboard.down('Space');
    else await pour.start();
    if (onPour) {
      await wait(280);
      await onPour(step);
    }
    try {
      await page.waitForFunction(
        (i) =>
          document.querySelector('.bar-action-row .settled') ||
          Number(document.querySelector('.physical-step-copy')?.dataset.stepIndex) !== i,
        { timeout: 4800 },
        index,
      );
    } finally {
      if (keys) await page.keyboard.up('Space');
      else await pour.end();
    }
  } else if (keys) {
    const times = Math.ceil((target - current) * (kind === 'stir' || kind === 'rim' ? 4 : 1));
    for (let i = 0; i < times; i++) {
      const key = {
        shake: i % 2 ? 'ArrowLeft' : 'ArrowRight',
        stir: 'ArrowRight',
        rim: 'ArrowRight',
        lift: 'ArrowUp',
      }[kind];
      await page.keyboard.press(key || 'Enter');
    }
  } else if (kind === 'stir' || kind === 'rim') {
    const r = Math.min(tool.width, tool.height) * 0.37;
    await tool.start(x + r, y);
    for (let i = 1; i <= Math.ceil((target - current) * 20) + 1; i++) {
      const angle = ((Math.PI * i) / 10) * (touch ? -1 : 1);
      await tool.move(x + Math.cos(angle) * r, y + Math.sin(angle) * r);
      if (i === 9) await onGesture?.(step);
    }
    await tool.end();
  } else if (kind === 'shake' || kind === 'lift') {
    await tool.start(x, y + (kind === 'lift' ? 60 : 0));
    if (kind === 'lift') {
      await tool.move(x, y);
      await onGesture?.(step);
      await tool.move(x, y - 72);
    } else {
      for (let i = current; i < target; i++) {
        await tool.move(x + (i % 2 ? -78 : 78), y);
        await wait(92);
        if (i === 2) await onGesture?.(step);
      }
    }
    await tool.end();
  } else if (kind === 'garnish') {
    const item = await pointerAt(page, '.garnish-piece', touch);
    await item.start();
    await item.move(item.x - 14, item.y - 21);
    await item.move(x, y);
    await onGesture?.(step);
    await item.end();
  } else {
    for (let i = current; i < target; i++) {
      await click(i % 2 === 0 ? stage : button);
      if (i < target - 1) await wait(90);
    }
  }
  await page.waitForFunction(
    (i) =>
      document.querySelector('.completion-panel') ||
      (document.querySelector('.physical-step-copy') &&
        Number(document.querySelector('.physical-step-copy').dataset.stepIndex) !== i),
    { timeout: 3600 },
    index,
  );
}

export async function mixDrink(page, options = {}) {
  const actions = [];
  let state;
  while ((state = await stepState(page))) {
    assert.ok(actions.length < 16, 'Step limit');
    actions.push(state.kind);
    await options.beforeStep?.(state);
    await playStep(page, state, options);
    await options.afterStep?.(state);
  }
  await page.waitForSelector('.completion-panel', { timeout: 3000 });
  console.log('  ' + actions.join(' → '));
  return actions;
}
