import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import BlindHome from './BlindHome';
import BlindLibrary from '../menu/Library';
import { clearFilters } from '../menu/filters';
import { BlindCabinet, BlindCreations, BlindRecipeDetail } from './BlindPages';
import { cocktails } from '../data';
import Lab from '../components/Lab';
import { useStoredState } from '../App';

const nav = [
  ['library', '找一杯'],
  ['creator', '自由创作'],
  ['cabinet', '我的酒柜'],
  ['favorites', '我的收藏'],
  ['creations', '我的灵感'],
];

const startup = new URLSearchParams(window.location.search);
const freeMix = startup.get('mix') === 'free';
const menu = startup.get('menu');
const directMix = cocktails.find((item) => item.id === startup.get('mix'));

export default function BlindApp() {
  const [view, setView] = useState(
    freeMix ? 'creator' : directMix ? 'lab' : ['all', 'store'].includes(menu) ? 'library' : 'home',
  );
  const [detail, setDetail] = useState(null);
  const [labId, setLabId] = useState(directMix?.id || 'negroni');
  const [filters, setFilters] = useState({ ...clearFilters, category: menu === 'store' ? '便利店' : '全部' });
  const [savedFilters, setSavedFilters] = useState(clearFilters);
  const [favorites, setFavorites] = useStoredState('tipsy-favorites', []);
  const [inventory, setInventory] = useStoredState('tipsy-inventory', [
    'gin',
    'whisky',
    'rum',
    'lemon',
    'lime',
    'syrup',
    'soda',
    'tonic',
    'mint',
    'ice',
  ]);
  const [creations, setCreations] = useStoredState('tipsy-creations', []);
  const [toast, setToast] = useState('');
  const searchInputRef = useRef(null);
  const focusSearch = useRef(false);
  const previousView = useRef('home');
  const lastDrink = useRef(null);
  const toastTimer = useRef(null);
  const currentDrink = cocktails.find((drink) => drink.id === labId) || cocktails[0];

  const notify = (message) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 3200);
  };

  useEffect(() => {
    const onShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        focusSearch.current = true;
        if (searchInputRef.current) searchInputRef.current.focus();
        setDetail(null);
        setView('library');
      }
    };
    window.addEventListener('keydown', onShortcut);
    const id = !directMix && startup.get('drink');
    if (id) setDetail(cocktails.find((drink) => drink.id === id) || null);
    return () => {
      window.removeEventListener('keydown', onShortcut);
      window.clearTimeout(toastTimer.current);
    };
  }, []);

  useLayoutEffect(() => {
    if (view === 'library' && focusSearch.current) {
      searchInputRef.current?.focus();
      focusSearch.current = false;
    } else if (lastDrink.current?.view === view) {
      const { id, y } = lastDrink.current;
      lastDrink.current = null;
      const button = document.querySelector('[data-drink-id="' + id + '"] .bh-drink-open');
      if (button) {
        window.scrollTo({ top: y, behavior: 'instant' });
        button.focus({ preventScroll: true });
        return;
      }
    }
    if (!['lab', 'creator'].includes(view)) lastDrink.current = null;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [view]);

  const toggleFavorite = (id) => {
    const adding = !favorites.includes(id);
    setFavorites((items) => (adding ? [...items, id] : items.filter((item) => item !== id)));
    notify(adding ? '收藏好了，喜欢的味道下次再见。' : '已从收藏中移除。');
  };
  const toggleInventory = (id) =>
    setInventory((items) => (items.includes(id) ? items.filter((item) => item !== id) : [...items, id]));
  const saveCreation = (creation) => {
    setCreations((items) => [creation, ...items]);
    notify('已存进「我的灵感」，下次接着调。');
  };
  const inStudio = view === 'lab' || view === 'creator';
  const navigate = (next) => {
    if (next === 'creator' && !inStudio) previousView.current = view;
    setToast('');
    setDetail(null);
    setView(next);
  };
  const startLab = (id) => {
    lastDrink.current = { id, view, y: window.scrollY };
    previousView.current = view;
    setLabId(id);
    setDetail(null);
    setToast('');
    setView('lab');
  };
  const shareDrink = async (drink) => {
    const url = `${window.location.protocol === 'file:' ? window.location.href.split('?')[0] : `${window.location.origin}${window.location.pathname}`}?drink=${drink.id}`;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard API unavailable');
      await navigator.clipboard.writeText(url);
      notify('配方链接已复制，把这一杯分享给朋友。');
    } catch {
      const field = document.createElement('textarea');
      const previousFocus = document.activeElement;
      field.value = url;
      field.setAttribute('readonly', '');
      field.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand('copy');
      field.remove();
      previousFocus?.focus({ preventScroll: true });
      notify(copied ? '配方链接已复制，把这一杯分享给朋友。' : '暂时无法自动复制，请使用浏览器地址分享。');
    }
  };

  return (
    <div className="blind-app">
      <div hidden={view !== 'home'}>
        <BlindHome
          active={view === 'home'}
          onOpenRecipe={setDetail}
          onOpenStore={() => {
            setFilters({ ...clearFilters, category: '便利店' });
            setView('library');
          }}
          onOpenLibrary={() => {
            setFilters(clearFilters);
            focusSearch.current = true;
            setView('library');
          }}
        />
      </div>
      {view !== 'home' && (
        <div className={`bh-workspace ${inStudio ? 'bar-workspace' : ''}`}>
          {!inStudio && (
            <>
              <header className="bh-workspace-header">
                <button
                  className="bh-workspace-brand"
                  onClick={() => navigate('home')}
                  aria-label="回到微醺首页"
                >
                  <strong>微醺</strong>
                  <span>AFTER HOURS</span>
                </button>
                <span className="bh-workspace-edition">你的夜晚，你的节奏。</span>
                <button className="bh-home-return" onClick={() => navigate('home')}>
                  回到今晚 <ArrowUpRight size={13} />
                </button>
              </header>
              <nav className="bh-subnav" aria-label="酒单与个人吧台">
                {nav.map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => navigate(id)}
                    className={view === id ? 'active' : ''}
                    aria-current={view === id ? 'page' : undefined}
                  >
                    {label}
                    {id === 'favorites' && favorites.length > 0 && <small>{favorites.length}</small>}
                    {id === 'creations' && creations.length > 0 && <small>{creations.length}</small>}
                  </button>
                ))}
              </nav>
            </>
          )}
          <div className="bh-workspace-content">
            {(view === 'library' || view === 'favorites') && (
              <BlindLibrary
                mode={view === 'favorites' ? 'favorites' : 'menu'}
                key={view}
                filters={view === 'favorites' ? savedFilters : filters}
                setFilters={view === 'favorites' ? setSavedFilters : setFilters}
                searchInputRef={searchInputRef}
                favorites={favorites}
                onFavorite={toggleFavorite}
                onOpen={setDetail}
                onBrowse={() => navigate('library')}
              />
            )}
            {view === 'cabinet' && (
              <BlindCabinet
                inventory={inventory}
                onToggle={toggleInventory}
                onOpen={setDetail}
                onStartLab={startLab}
              />
            )}
            {view === 'creations' && (
              <BlindCreations
                creations={creations}
                onCreate={() => navigate('creator')}
                onDelete={(index) => {
                  setCreations((items) => items.filter((_, i) => i !== index));
                  notify('已删除这份灵感。');
                }}
              />
            )}
            {(view === 'lab' || view === 'creator') && (
              <Lab
                key={view === 'creator' ? 'creator' : 'recipe'}
                recipe={currentDrink}
                allRecipes={cocktails}
                initialMode={view === 'creator' ? 'creator' : 'recipe'}
                onModeChange={(mode) => navigate(mode === 'creator' ? 'creator' : 'lab')}
                onChangeRecipe={setLabId}
                onFavorite={toggleFavorite}
                favorites={favorites}
                onSaveCreation={saveCreation}
                onBack={() => navigate(previousView.current)}
                onCreations={() => navigate('creations')}
                onRecipe={() => setDetail(currentDrink)}
                onExit={view === 'lab' ? () => navigate(previousView.current) : undefined}
                exitLabel={
                  { library: '回到酒单', favorites: '回到收藏', cabinet: '回到酒柜' }[previousView.current]
                }
              />
            )}
          </div>
          {!inStudio && (
            <footer className="bh-workspace-footer">
              <span>微醺 · AFTER HOURS</span>
              <span>享受风味，也享受清醒。未成年人请勿饮酒。</span>
            </footer>
          )}
        </div>
      )}
      {detail && (
        <BlindRecipeDetail
          drink={detail}
          onClose={() => setDetail(null)}
          onStart={view === 'lab' ? () => setDetail(null) : startLab}
          resume={view === 'lab'}
          isFavorite={favorites.includes(detail.id)}
          onFavorite={toggleFavorite}
          onShare={shareDrink}
        />
      )}
      {toast && (
        <div className="bh-toast" role="status">
          <Check size={16} />
          <span>{toast}</span>
          <button onClick={() => setToast('')} aria-label="关闭提示">
            <X size={13} />
          </button>
        </div>
      )}
    </div>
  );
}
