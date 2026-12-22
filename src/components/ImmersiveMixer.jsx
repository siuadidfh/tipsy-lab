import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Ellipsis,
  Heart,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import { buildBarFlow, barScene } from './barFlow';
import BarScene from './BarScene';
import { useStudio } from '../studio/useStudio';
import { ActionButton, instructions, SoundSwitch, useBarAction, useGarnishDrag } from './BarTools';

const pad = (number) => String(number).padStart(2, '0');

function RecipeSwitcher({ recipe, allRecipes, onChangeRecipe }) {
  return (
    <div className="bar-switcher">
      <h1>
        {recipe.name}
        <ChevronDown size={15} />
      </h1>
      <select
        id="recipe-select"
        aria-label="切换配方"
        value={recipe.id}
        onChange={(e) => onChangeRecipe(e.target.value)}
      >
        {['经典与家调', '便利店快调'].map((label, i) => (
          <optgroup key={label} label={label}>
            {allRecipes
              .filter((item) => !!item.store === !!i)
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} · {item.en}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}

function StudioMenu({ action, motion, index, undo, reset, scene }) {
  const [open, setOpen] = useState(false);
  const menu = useRef(null);
  const trigger = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (!menu.current?.contains(e.target)) setOpen(false);
    };
    const key = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('pointerdown', close, true);
    document.addEventListener('focusin', close);
    document.addEventListener('keydown', key, true);
    return () => {
      document.removeEventListener('pointerdown', close, true);
      document.removeEventListener('focusin', close);
      document.removeEventListener('keydown', key, true);
    };
  }, [open]);
  const key =
    action?.kind === 'shake'
      ? '交替按左右键摇壶'
      : action?.kind === 'lift'
        ? '按 ↑ 键提勺'
        : motion.gesture
          ? '按左右键转动'
          : motion.pour
            ? '按住空格键倒入，松开暂停'
            : '按回车键操作';
  const gesture = motion.pour
    ? '按住器具，上滑减速，下滑加速。松手暂停，到量自动停。'
    : action
      ? instructions(action)[2] + '。'
      : '';
  return (
    <div className="studio-menu" ref={menu}>
      <button
        type="button"
        className="studio-icon menu-trigger"
        aria-label="操作说明与更多选项"
        title="操作说明与更多选项"
        ref={trigger}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Ellipsis size={22} />
      </button>
      {open && (
        <div className="studio-popover">
          <div className="studio-contents">
            <strong>{scene.label}</strong>
            <span>
              {Math.floor(scene.ml * 10) / 10} ml
              {scene.ice ? ' · ' + scene.ice + (scene.iceVariant === 'crushed' ? ' 份碎冰' : ' 块冰') : ''}
            </span>
          </div>
          {action && (
            <>
              <p>{action.description}</p>
              <p className="studio-assist">
                {gesture}
                <span>{key}。</span>
              </p>
              <button
                type="button"
                className="undo-step"
                disabled={!index && !motion.value}
                onClick={() => undo(motion.value > 0)}
              >
                <Undo2 size={16} />
                {motion.value ? '重做这步' : '上一步'}
              </button>
            </>
          )}
          <button type="button" className="reset-mixer" onClick={reset}>
            <RotateCcw size={16} />
            {action ? '重新开始' : '再调一杯'}
          </button>
        </div>
      )}
    </div>
  );
}

function actionTitle(action) {
  if (action.ingredient) return action.optional ? '巴氏杀菌蛋清' : action.ingredient.name;
  if (action.kind === 'ice')
    return action.iceVariant === 'crushed'
      ? '碎冰'
      : action.target === 1
        ? '大冰块'
        : action.vessel === 'shaker'
          ? '给摇壶加冰'
          : '杯中加冰';
  if (action.kind === 'shake') return action.dry ? '左右干摇' : '左右摇壶';
  if (action.kind === 'stir') return '沿杯壁画圈';
  if (action.kind === 'lift') return '向上提起吧勺';
  if (action.kind === 'rim') return '画圈滚盐边';
  if (action.kind === 'muddle') return '轻压方糖';
  if (action.kind === 'drops') return '点入苦精';
  if (action.kind === 'garnish') return action.garnishName;
  return action.title;
}

function Measure({ action, motion, unit }) {
  const { value, done } = motion;
  const relative = unit === '%';
  const rad = unit === '圈';
  const current = relative
    ? Math.floor(value * 100)
    : rad
      ? Math.floor(value * 4) / 4
      : Math.floor(value * 10) / 10;
  const count = action.target > 1 || rad;
  const showLive = count && value > 0 && !done;
  const liveText = relative ? current + '%' : current + ' / ' + action.target + ' ' + unit;
  return (
    <div className="bar-measure">
      {count && (
        <div className="measure-label" aria-hidden="true">
          {showLive && (
            <>
              <span>{current}</span>
              <i>/</i>
            </>
          )}
          {!showLive && action.ingredient?.parts && (
            <small className="bar-parts">{action.ingredient.parts} 份 · </small>
          )}
          {action.target}
          <small>{unit}</small>
        </div>
      )}
      <span
        className="measure-ticks studio-sr"
        role="progressbar"
        aria-label={action.title}
        aria-valuemax={action.target}
        aria-valuenow={Number(value.toFixed(2))}
        aria-valuetext={liveText}
      />
    </div>
  );
}

function Completion({ recipe, favorites, onFavorite, onExit, exitLabel, reset, withEgg }) {
  const saved = favorites.includes(recipe.id);
  const noEgg = recipe.id === 'whisky-sour' && !withEgg;
  return (
    <div className="completion-panel bar-complete">
      <div className="studio-index">
        <Check size={17} />
        调好了
      </div>
      <h2 tabIndex={-1}>{recipe.name}</h2>
      <p>
        {noEgg ? '无蛋清 · ' : ''}
        {(noEgg ? recipe.notes.slice(1) : recipe.notes).join(' · ')}
      </p>
      <div className="completion-exit-actions">
        {onExit ? (
          <button type="button" className="bar-button" onClick={onExit}>
            完成，{exitLabel || '回到今晚'} <ArrowRight size={17} />
          </button>
        ) : (
          <button type="button" className="bar-button" onClick={reset}>
            再调一杯 <RotateCcw size={16} />
          </button>
        )}
        <button
          className={'button studio-icon favorite-drink' + (saved ? ' saved' : '')}
          title={saved ? '取消收藏' : '收藏这一杯'}
          aria-pressed={saved}
          onClick={() => onFavorite(recipe.id)}
        >
          <Heart size={21} fill={saved ? 'currentColor' : 'none'} />
          <span className="studio-sr">{saved ? '已收藏' : '收藏这一杯'}</span>
        </button>
      </div>
    </div>
  );
}

function Step({
  recipe,
  audio,
  flow,
  index,
  withEgg,
  advance,
  skipEgg,
  undo,
  reset,
  keyboard,
  update,
  fallback,
  onBack,
  onRecipe,
  ...props
}) {
  const action = flow[index];
  const done = !action;
  const stageRef = useRef(null);
  const zoneRef = useRef(null);
  const controlRef = useRef(null);
  const rootRef = useRef(null);
  const start = useMemo(() => barScene(recipe, flow, index, 0), [recipe, flow, index]);
  const bar = useBarAction(action, audio, start.ice > 0, advance);
  const drag = useGarnishDrag(action, bar, stageRef);
  const motion = { ...bar, ...drag };
  const scene = motion.value === 0 ? start : barScene(recipe, flow, index, motion.value);
  const [, , hint, unit] = action ? instructions(action) : [];
  const frame = { recipe, scene, action, ...motion, done: motion.done || done };
  useLayoutEffect(() => {
    update(frame, zoneRef.current);
  });
  useEffect(() => {
    if (keyboard.current) {
      const target = done
        ? rootRef.current?.querySelector('.bar-complete h2')
        : motion.gesture
          ? stageRef.current
          : controlRef.current;
      target?.focus({ preventScroll: true });
    }
  }, []);
  useEffect(() => {
    const fromPage = (event) => {
      if (
        event.target !== document.body ||
        !stageRef.current ||
        event.repeat ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        document.querySelector('[role="dialog"],.studio-popover')
      )
        return;
      const press = event.key === ' ' || event.key === 'Enter';
      if (!press && !(motion.gesture && event.key.startsWith('Arrow'))) return;
      event.preventDefault();
      keyboard.current = true;
      stageRef.current.focus({ preventScroll: true });
      if (motion.stageProps.onKeyDown) motion.stageProps.onKeyDown(event);
      else motion.tap();
    };
    document.addEventListener('keydown', fromPage);
    return () => document.removeEventListener('keydown', fromPage);
  }, []);
  const amount = Math.floor(scene.ml * 10) / 10;
  const label =
    scene.label +
    '，' +
    amount +
    ' 毫升' +
    (scene.ice ? '，' + scene.ice + (scene.iceVariant === 'crushed' ? ' 份碎冰' : ' 块冰') : '');
  return (
    <div
      className={'studio-content' + (done ? ' is-finished' : '')}
      ref={rootRef}
      onKeyDownCapture={() => (keyboard.current = true)}
      onPointerDownCapture={() => (keyboard.current = false)}
    >
      <header className="studio-header">
        {onBack && (
          <button className="studio-icon studio-back" onClick={onBack} title="返回" aria-label="返回">
            <ArrowLeft size={22} />
          </button>
        )}
        <RecipeSwitcher recipe={recipe} {...props} />
        <div className="studio-options">
          {onRecipe && (
            <button
              className="studio-icon bh-home-return"
              onClick={onRecipe}
              title="查看配方"
              aria-label="查看配方"
            >
              <BookOpen size={19} />
            </button>
          )}
          <SoundSwitch audio={audio} compact />
          <StudioMenu {...{ action, index, motion, undo, reset, scene }} />
        </div>
      </header>
      <section
        ref={zoneRef}
        className={
          'mixing-stage immersive-stage vessel-' + scene.vessel + ' action-' + (action?.kind || 'finished')
        }
      >
        <div
          className="bar-visual"
          role="img"
          aria-label={label}
          data-source={action?.source}
          data-ice={scene.ice}
          data-foam={scene.foam}
          data-rim={scene.rim}
          data-fizz={scene.fizz}
          data-garnish={scene.garnish}
        >
          {fallback && <BarScene {...frame} />}
          <span className="studio-sr volume-indicator">{amount} ml</span>
        </div>
        {!done && (
          <button
            type="button"
            ref={stageRef}
            disabled={motion.done}
            aria-label={hint}
            aria-describedby="step-heading"
            className={
              'bar-surface' +
              (motion.gesture || motion.dragHandlers ? ' gesture-surface' : '') +
              (motion.pour ? ' pour-surface' : '') +
              (motion.active || motion.dragging ? ' engaged' : '')
            }
            {...(motion.dragHandlers || motion.stageProps)}
          />
        )}
      </section>
      <section className="mixing-instructions immersive-instructions">
        {done ? (
          <Completion {...props} recipe={recipe} withEgg={withEgg} reset={reset} />
        ) : (
          <>
            <div
              className="physical-step-copy"
              data-step-kind={action.kind}
              data-step-target={action.target}
              data-step-index={index}
              data-step-total={flow.length}
              data-dry={action.dry || undefined}
            >
              <div className="studio-index" aria-label={'第 ' + (index + 1) + ' 步，共 ' + flow.length + ' 步'}>
                <b>{pad(index + 1)}</b>
                <i>/</i>
                {pad(flow.length)}
              </div>
              <h2
                id="step-heading"
                className={actionTitle(action).length > 7 ? 'long-title' : ''}
                aria-live="polite"
              >
                {actionTitle(action)}
                <span className="studio-sr">，{action.description}</span>
              </h2>
            </div>
            {unit && <Measure action={action} motion={motion} unit={unit} />}
            <div className="bar-action-row" style={{ '--filled': (100 * motion.value) / action.target + '%' }}>
              <ActionButton
                action={action}
                motion={motion}
                fallback={fallback}
                recipe={recipe}
                controlRef={controlRef}
              />
              {action.optional && (
                <button
                  className="skip-egg"
                  onClick={skipEgg}
                  disabled={motion.active || motion.done || motion.value > 0}
                >
                  不加蛋清
                </button>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default function ImmersiveMixer({ recipe, audio, ...props }) {
  const [index, setIndex] = useState(0);
  const [withEgg, setWithEgg] = useState(true);
  const [revision, setRevision] = useState(0);
  const { host, update, fallback } = useStudio();
  const keyboard = useRef(false);
  const flow = useMemo(() => buildBarFlow(recipe, withEgg), [recipe, withEgg]);
  const advance = () => {
    if (index + 1 === flow.length) audio.play('finish');
    setIndex(index + 1);
  };
  const reset = () => {
    audio.silence();
    setIndex(0);
    setWithEgg(true);
    setRevision((n) => n + 1);
  };
  const undo = (redo) => {
    audio.silence();
    if (redo) {
      setRevision((n) => n + 1);
      return;
    }
    if (!withEgg && flow[index].vessel === 'shaker' && flow[index].kind === 'ice') setWithEgg(true);
    else setIndex(Math.max(0, index - 1));
  };
  useEffect(() => () => audio.silence(), []);
  return (
    <div className="recipe-mixer immersive-mixer" ref={host} data-fallback={fallback || undefined}>
      <Step
        key={index + '-' + revision + '-' + withEgg}
        {...props}
        {...{ recipe, audio, index, flow, withEgg, advance, undo, reset, keyboard, update, fallback }}
        skipEgg={() => setWithEgg(false)}
      />
    </div>
  );
}
