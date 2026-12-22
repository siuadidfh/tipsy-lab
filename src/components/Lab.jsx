import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, FlaskConical, Heart, Minus, Plus, RotateCcw, Wine } from 'lucide-react';
import { creatorIngredients } from '../data';
import CupShelf from '../menu/CupShelf';
import ImmersiveMixer from './ImmersiveMixer';
import { useBarAudio } from './useBarAudio';
import { SoundSwitch, useBarAction } from './BarTools';
import BarScene from './BarScene';
import { useStudio } from '../studio/useStudio';

const groups = { base: '基酒', mixer: '调味', garnish: '装饰', store: '便利店' };
const colors = {
  gin: '#f4f8ff',
  rum: '#fafdf9',
  vodka: '#fbfcff',
  tonic: '#f5faff',
  soda: '#f5fcff',
  whisky: '#ec932d',
  lemon: '#f5ea99',
  orange: '#ffa525',
  cola: '#672a08',
  cranberry: '#d51c44',
  syrup: '#fffaeb',
};
const carbonated = new Set(['tonic', 'soda', 'cola']);
const drinkColor = (item) => (item?.store ? item.color : colors[item?.id]);
const isSparkling = (item) => item?.carbonated ?? carbonated.has(item?.id);
const garnishIds = { mint: 'mojito', 'orange-slice': 'aperol-spritz', lime: 'gin-tonic' };

function mixColor(pours, total) {
  if (!total) return '#eff6ff';
  const channels = [1, 3, 5].map((i) => {
    let absorb = 0;
    for (const item of pours) {
      if (!item.amount) continue;
      const value = parseInt(drinkColor(item).slice(i, i + 2), 16) / 255;
      absorb += (Math.log(value) * item.amount) / total;
    }
    return Math.round(Math.exp(absorb) * 255)
      .toString(16)
      .padStart(2, '0');
  });
  return '#' + channels.join('');
}

function CreatorGlass({ update, fallback, recipe, scene, finish, audio, result }) {
  const ref = useRef(null);
  const action = useMemo(
    () => (scene.fizz ? { kind: 'lift', target: 1 } : { kind: 'stir', target: 2 }),
    [scene.fizz],
  );
  const motion = useBarAction(action, audio, true, finish);
  const frame = { recipe, scene, action: scene.ml && !result ? action : null, ...motion };
  useLayoutEffect(() => {
    update(frame, ref.current);
  });
  return (
    <>
      <div ref={ref} className="mixing-stage immersive-stage creator-glass">
        <div className="bar-visual" role="img" aria-label={recipe.glass + '，' + scene.ml + ' 毫升'}>
          {fallback && <BarScene {...frame} />}
        </div>
        {scene.ml > 0 && !result && (
          <button
            type="button"
            className="bar-surface gesture-surface"
            aria-label={scene.fizz ? '上提吧勺' : '绕杯画圈'}
            {...motion.stageProps}
            disabled={motion.done}
          />
        )}
      </div>
      {scene.ml > 0 && !result && (
        <div className="creator-finish">
          <button
            className="bar-button creator-mix-button"
            onClick={motion.tap}
            disabled={motion.done}
            style={{ '--filled': (100 * motion.value) / action.target + '%' }}
          >
            {motion.done
              ? '调好了'
              : scene.fizz
                ? '轻提吧勺'
                : motion.value
                  ? '搅拌 ' + Math.floor(motion.value * 4) / 4 + ' / 2 圈'
                  : '沿杯壁搅拌两圈'}
            <ArrowRight size={16} />
          </button>
        </div>
      )}
    </>
  );
}

function Creator({ audio, onSave, onBack, onCreations }) {
  const [pours, setPours] = useState([]);
  const [result, setResult] = useState(false);
  const [name, setName] = useState('今晚的灵感');
  const [saved, setSaved] = useState(false);
  const [group, setGroup] = useState('base');
  const { host, update, fallback } = useStudio();
  const list = useRef(null);
  useEffect(() => () => audio.silence(), []);
  useLayoutEffect(() => {
    if (list.current) list.current.scrollLeft = list.current.scrollWidth;
  }, [pours.length]);
  const total = pours.reduce((sum, item) => sum + item.amount, 0);
  const abv = total
    ? Math.round((10 * pours.reduce((sum, item) => sum + item.amount * item.abv, 0)) / total) / 10
    : 0;
  const has = (id) => pours.some((p) => p.id === id);
  const taste =
    has('oolong') || has('jasmine') || has('blackTea')
      ? '清新茶香'
      : has('lager')
        ? '清爽麦香'
        : has('cultured')
          ? '乳酸香甜'
          : has('peachCan') || has('grapeCan') || has('plum') || has('appleJuice')
            ? '果香轻甜'
            : has('cranberry')
              ? '莓果酸甜'
              : has('lemon')
                ? '明亮柑橘'
                : has('syrup') || has('cola')
                  ? '甜润顺口'
                  : has('tonic')
                    ? '清爽微苦'
                    : '干净纯粹';
  const garnish = pours.findLast((item) => item.type === 'garnish');
  const latest = pours.at(-1);
  const cup = pours.some((i) => i.store) || (!total && group === 'store');
  const recipe = {
    id: garnishIds[garnish?.id] || 'gin-tonic',
    glass: cup ? '冰杯' : '高球杯',
    store: cup,
    density: has('cultured') ? 1.1 : has('tomato') ? 1.3 : has('orangeJuice') ? 0.56 : 0.013,
  };
  const color = mixColor(pours, total);
  const scene = {
    color,
    total: 210,
    ml: total,
    label: recipe.glass,
    vessel: 'glass',
    custom: true,
    ready: result,
    fizz: pours.some(isSparkling),
    foam: has('lager'),
    garnish: !!garnish,
    fruitIds: pours.filter((item) => item.type === 'garnish').map((item) => item.id),
    ice: cup ? 5 : total ? 4 : 0,
    iceVariant: 'cubes',
    drops: 0,
    mint: has('mint'),
    streamColor: drinkColor(latest),
    last: latest,
    carbonated: isSparkling(latest),
  };
  const edit = (items) => {
    setPours(items);
    setSaved(false);
    setResult(false);
  };
  const reset = () => {
    audio.silence();
    edit([]);
    setGroup('base');
    setName('今晚的灵感');
  };
  const add = (item) => {
    if (total + item.amount > 210) return;
    audio.play(item.type === 'garnish' ? 'garnish' : isSparkling(item) ? 'fizz' : 'measure');
    edit([...pours, { ...item, key: item.id + '-' + Date.now() + '-' + pours.length }]);
  };
  const finish = () => {
    audio.play('finish');
    setResult(true);
  };
  const save = () => {
    if (saved) {
      onCreations?.();
      return;
    }
    onSave({ name: name.trim(), pours, abv, taste, color, date: new Date().toISOString() });
    setSaved(true);
  };
  return (
    <div
      className="recipe-mixer immersive-mixer creator-layout studio-creator"
      ref={host}
      data-fallback={fallback || undefined}
    >
      <div className={'studio-content creator-content' + (result ? ' creation-done' : '')}>
        <header className="studio-header">
          {onBack && (
            <button className="studio-icon studio-back" aria-label="返回" onClick={onBack}>
              <ArrowLeft size={22} />
            </button>
          )}
          <h1>自由创作</h1>
          <div className="studio-options">
            <SoundSwitch audio={audio} compact />
            <button
              className="studio-icon"
              aria-label="清空创作"
              title="清空创作"
              onClick={reset}
              disabled={!pours.length}
            >
              <RotateCcw size={18} />
            </button>
          </div>
        </header>
        <CreatorGlass
          key={pours.map((p) => p.key).join(',') + result}
          {...{ recipe, scene, finish, audio, result, update, fallback }}
        />
        <div className="creator-editor">
          {result ? (
            <div className="creator-result">
              <label htmlFor="name-drink">给这杯酒取个名字</label>
              <input
                id="name-drink"
                aria-label="给你的特调起个名字"
                placeholder="我的特调"
                maxLength={16}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSaved(false);
                }}
              />
              <p>
                {taste} · {total} ml · 约 {abv}% vol
              </p>
              <div className="save-creation">
                <button
                  className="button bar-button"
                  disabled={!name.trim() || (saved && !onCreations)}
                  onClick={save}
                >
                  {saved ? <ArrowRight size={17} /> : <Heart size={17} />}
                  {saved ? (onCreations ? '查看我的灵感' : '已经保存') : '存进我的灵感'}
                </button>
                <button className="adjust-creation" onClick={() => setResult(false)}>
                  继续调整
                </button>
              </div>
            </div>
          ) : (
            <>
              <div role="group" className="creator-groups" aria-label="选择原料分类">
                {Object.entries(groups).map(([type, title]) => (
                  <button key={type} aria-pressed={group === type} onClick={() => setGroup(type)}>
                    {title}
                  </button>
                ))}
              </div>
              {group === 'store' ? (
                <CupShelf add={add} total={total} />
              ) : (
                <div className="studio-ingredients">
                  {creatorIngredients
                    .filter((i) => i.type === group)
                    .map((item) => {
                      const count = pours.filter((p) => p.id === item.id).length;
                      const full = total + item.amount > 210;
                      return (
                        <button
                          key={item.id}
                          className={'ingredient-option' + (count ? ' selected' : '')}
                          onClick={() => add(item)}
                          disabled={full}
                          title={full ? '杯子已满，先移除一份' : item.description}
                        >
                          <strong>{item.name}</strong>
                          {item.amount > 0 && <small>{item.amount} ml</small>}
                          <Plus size={14} />
                        </button>
                      );
                    })}
                </div>
              )}
              <div className="creator-summary">
                <span>
                  {total} <small>/ 210 ml</small>
                </span>
                {total > 0 && <span>约 {abv}% vol</span>}
              </div>
              <div className="poured-list" ref={list}>
                {pours.map((item) => (
                  <button
                    key={item.key}
                    aria-label={'移除一份' + item.name}
                    onClick={() => edit(pours.filter((p) => p.key !== item.key))}
                  >
                    {item.name}
                    <Minus size={12} />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
export default function Lab({
  recipe,
  allRecipes,
  onChangeRecipe,
  onFavorite,
  favorites,
  onSaveCreation,
  onExit,
  exitLabel,
  onBack,
  onCreations,
  onRecipe,
  onModeChange,
  initialMode = 'recipe',
}) {
  const [localMode, setLocalMode] = useState(initialMode);
  const mode = onModeChange ? initialMode : localMode;
  const setMode = onModeChange || setLocalMode;
  const audio = useBarAudio();
  return (
    <div className={`lab-page mode-${mode}`}>
      <div className="page-heading lab-heading">
        <div>
          <span className="eyebrow">AFTER HOURS</span>
          <h1>{mode === 'recipe' ? '跟着配方调一杯' : '自由创作'}</h1>
        </div>
        <div className="segmented-control" role="tablist" aria-label="调酒模式">
          <button
            className={mode === 'recipe' ? 'active' : ''}
            onClick={() => setMode('recipe')}
            role="tab"
            aria-selected={mode === 'recipe'}
          >
            <Wine size={16} /> 跟着配方
          </button>
          <button
            className={mode === 'creator' ? 'active' : ''}
            onClick={() => setMode('creator')}
            role="tab"
            aria-selected={mode === 'creator'}
          >
            <FlaskConical size={16} /> 自由创作
          </button>
        </div>
      </div>
      {mode === 'recipe' ? (
        <ImmersiveMixer
          key={recipe.id}
          recipe={recipe}
          allRecipes={allRecipes}
          onChangeRecipe={onChangeRecipe}
          onFavorite={onFavorite}
          favorites={favorites}
          onExit={onExit}
          exitLabel={exitLabel}
          onBack={onBack}
          onRecipe={onRecipe}
          audio={audio}
        />
      ) : (
        <Creator audio={audio} onSave={onSaveCreation} onBack={onBack} onCreations={onCreations} />
      )}
    </div>
  );
}
