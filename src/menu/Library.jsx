import React, { useState } from 'react';
import { ArrowRight, ChevronDown, Heart, Search, SlidersHorizontal, X } from 'lucide-react';
import { cocktails } from '../data';
import { servePhoto } from '../blind/recipeCard';
import { categories, filterDrinks, clearFilters } from './filters';

// Alternate the first position by row so neither column becomes the difficult half of the menu.
const classics = cocktails.filter((d) => !d.store);
const cups = cocktails.filter((d) => d.store);
const menuOrder = Array.from({ length: Math.max(classics.length, cups.length) }, (_, i) =>
  i % 2 ? [cups[i], classics[i]] : [classics[i], cups[i]],
)
  .flat()
  .filter(Boolean);
const options = (drinks, property) => [...new Set(drinks.map((drink) => drink[property]))];

function MenuEntry({ drink, saved, onOpen, onFavorite }) {
  return (
    <article className="bh-drink-row" data-drink-id={drink.id}>
      <button
        className="bh-drink-open"
        onClick={() => onOpen(drink)}
        aria-label={'查看' + drink.name + '配方'}
        aria-describedby={'menu-items-' + drink.id + ' menu-strength-' + drink.id}
      >
        <img className="menu-photo" width="80" height="80" src={servePhoto(drink)} alt="" loading="lazy" />
        <span className="bh-row-name">
          <strong>{drink.name}</strong>
          <small id={'menu-items-' + drink.id}>
            {drink.store
              ? drink.ingredients
                  .slice(0, 2)
                  .map((item) => item.name)
                  .join(' ＋ ')
              : [drink.base, ...drink.tags.slice(0, 2)].join(' · ')}
          </small>
        </span>
        <span id={'menu-strength-' + drink.id} className="bh-row-abv" title="酒精度估算">
          约 {drink.abv}%
        </span>
      </button>
      <button
        className={'bh-row-favorite' + (saved ? ' saved' : '')}
        onClick={() => onFavorite(drink.id)}
        aria-label={(saved ? '取消收藏' : '收藏') + drink.name}
        aria-pressed={saved}
      >
        <Heart size={18} strokeWidth={1.6} fill={saved ? 'currentColor' : 'none'} />
      </button>
    </article>
  );
}

export default function BlindLibrary({
  filters,
  setFilters,
  searchInputRef,
  favorites,
  onFavorite,
  onOpen,
  mode,
  onBrowse,
}) {
  const { search, category, base, mood } = filters;
  const [expanded, setExpanded] = useState(!!(filters.base || filters.mood));
  const saved = mode === 'favorites';
  const source = saved ? menuOrder.filter((d) => favorites.includes(d.id)) : menuOrder;
  const emptyShelf = saved && !source.length;
  const store = category === '便利店';
  const selection = store ? cups : cocktails;
  const filtered = filterDrinks(source, filters);
  const update = (patch) => setFilters((current) => ({ ...current, ...patch }));
  const selectCategory = (next) => {
    if (next === category) return;
    // Keep compatible filters when narrowing to the ice-cup menu.
    const patch = { category: next };
    if (next === '便利店') {
      if (!cups.some((d) => d.base === base)) patch.base = '';
      if (!cups.some((d) => d.mood === mood)) patch.mood = '';
    }
    update(patch);
  };
  const showFilters = expanded;
  return (
    <div className="bh-library page-enter">
      <div className="bh-page-intro">
        <div>
          <h1>{saved ? '我的收藏' : store ? '便利店快调' : '找一杯'}</h1>
          {store && <p>两种饮品，一个冰杯。按份倒，约 1 分钟。</p>}
        </div>
        <span className="bh-page-count" aria-live="polite">
          {filtered.length}
          <small> 杯</small>
        </span>
      </div>
      <div className="bh-search">
        <Search size={20} strokeWidth={1.55} />
        <input
          ref={searchInputRef}
          value={search}
          onChange={(event) => update({ search: event.target.value })}
          placeholder={store ? '试试搜「乌龙茶」或「啤酒 + 雪碧」' : '搜酒名、基酒、原料或口味'}
          aria-label="搜索酒名、基酒、原料或风味"
          enterKeyHint="search"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) e.currentTarget.blur();
          }}
        />
        {search && (
          <button
            onClick={() => {
              update({ search: '' });
              searchInputRef.current?.focus();
            }}
            aria-label="清空搜索"
          >
            <X size={17} />
          </button>
        )}
        <kbd>⌘ K</kbd>
        <button
          className="menu-refine"
          aria-controls="menu-refinements"
          aria-expanded={showFilters}
          aria-label="筛选基酒和心情"
          onClick={() => setExpanded(!expanded)}
        >
          <SlidersHorizontal size={18} color={base || mood ? 'var(--blue)' : 'currentColor'} />
        </button>
      </div>
      <div className="bh-filters">
        <div className="bh-category-tabs" role="tablist" aria-label="酒单分类">
          {categories.map((item) => (
            <button
              role="tab"
              aria-selected={category === item}
              key={item}
              className={category === item ? 'active' : ''}
              onClick={() => selectCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <div className={'bh-select-filters' + (showFilters ? ' is-open' : '')} id="menu-refinements">
          <label>
            <select
              value={base}
              onChange={(event) => update({ base: event.target.value })}
              aria-label="选择基酒"
            >
              <option value="">全部基酒</option>
              {options(selection, 'base').map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <ChevronDown size={13} />
          </label>
          <label>
            <select
              value={mood}
              onChange={(event) => update({ mood: event.target.value })}
              aria-label="选择喝酒心情"
            >
              <option value="">任意心情</option>
              {options(selection, 'mood').map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <ChevronDown size={13} />
          </label>
          {(base || mood) && (
            <button className="menu-reset" onClick={() => update({ base: '', mood: '' })}>
              重置
            </button>
          )}
        </div>
      </div>
      {filtered.length ? (
        <div className="bh-drink-list">
          {filtered.map((drink) => (
            <MenuEntry
              key={drink.id}
              drink={drink}
              saved={favorites.includes(drink.id)}
              onFavorite={onFavorite}
              onOpen={onOpen}
            />
          ))}
        </div>
      ) : (
        <div className="bh-empty">
          <h2>{emptyShelf ? '还没有收藏' : '没有匹配的酒'}</h2>
          <p>{emptyShelf ? '点酒名旁的爱心，就能收在这里。' : '可以少选一个条件，或换一种原料。'}</p>
          <button
            onClick={() => {
              setFilters(clearFilters);
              if (emptyShelf) onBrowse();
            }}
          >
            {emptyShelf ? '去找一杯' : '清空搜索与筛选'} <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
