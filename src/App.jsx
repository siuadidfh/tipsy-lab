import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, Check, CheckCircle2, ChevronDown, ChevronRight,
  Clock3, Compass, Dices, Droplets, FlaskConical, GlassWater, Headphones, Heart, Info, Leaf,
  Martini, Menu, Moon, MoonStar, PackageOpen, Plus, Search, Share2, Sparkles, Sun, Trash2,
  UsersRound, Wine, X,
} from 'lucide-react';
import { cocktailStock, cocktails, inventoryItems } from './data';
import { categories, filterDrinks } from './menu/filters';
import { servePhoto } from './blind/recipeCard';
import Lab from './components/Lab';
import CocktailVisual, { BrandMark, InventoryIcon } from './components/CocktailVisual';

const drinkImage = (drink) => (window.location.protocol !== 'file:' && drink.image) || servePhoto(drink);

function useStoredState(key, fallback) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : fallback;
    } catch { return fallback; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be disabled; the app still works for this session. */ }
  }, [key, value]);
  return [value, setValue];
}

function CocktailCard({ drink, favorite, onFavorite, onOpen }) {
  return (
    <article className="cocktail-card">
      <button className="card-open" onClick={() => onOpen(drink)} aria-label={`查看${drink.name}的配方`}>
        <div className="card-image-wrap">
          <img src={drinkImage(drink)} alt={`${drink.name}鸡尾酒`} loading="lazy" />
          <div className="card-image-shade" />
          <span className="card-category">{drink.category === '清爽' ? <Leaf size={11} /> : drink.category === '浓郁' ? <Moon size={11} /> : <Sparkles size={11} />}{drink.category}</span>
          <span className="card-abv">{drink.abv}% vol</span>
        </div>
        <div className="card-content">
          <div className="card-title"><h3>{drink.name}</h3><ArrowUpRight size={19} /></div>
          <span className="drink-english">{drink.en}</span>
          <p>{drink.description}</p>
          <div className="card-footer"><div><span>{drink.base}</span><i /> <span>{drink.flavor}</span><i /><span>{drink.time} 分钟</span></div><span className="difficulty">{drink.difficulty}</span></div>
        </div>
      </button>
      <button className={`favorite-button ${favorite ? 'is-favorite' : ''}`} onClick={() => onFavorite(drink.id)} aria-label={favorite ? `取消收藏${drink.name}` : `收藏${drink.name}`} title={favorite ? '取消收藏' : '收藏这杯'}>
        <Heart size={17} fill={favorite ? 'currentColor' : 'none'} />
      </button>
    </article>
  );
}

const moods = [
  { name: '下班之后', caption: '把疲惫留在门外', icon: MoonStar },
  { name: '好友小聚', caption: '快乐要有碰杯声', icon: UsersRound },
  { name: '独处时刻', caption: '和自己好好聊聊', icon: Headphones },
  { name: '午后放空', caption: '偷一点悠闲时光', icon: Sun },
];

function Discover({ onOpen, onFavorite, favorites, onExplore, onRandom, onStartLab, search, onClearSearch, category, setCategory, base, setBase, mood, setMood, onCabinet }) {
  const filtered = useMemo(() => filterDrinks(cocktails, { search, category, base, mood }), [search, category, base, mood]);

  return (
    <div className="discover-page page-enter">
      <div className="welcome-line"><span><span className="live-dot" /> 小酒馆已营业</span><span>今天也值得，好好喝一杯。</span></div>
      <section className="hero">
        <div className="hero-copy">
          <div className="hero-star star-one">✦</div><div className="hero-star star-two">✧</div>
          <span className="hero-eyebrow">A LITTLE TIPSY, A LOT OF HAPPY</span>
          <h1>今晚，把心情<br />调成喜欢的味道。</h1>
          <p>不必等特别的时刻。<br />一杯亲手调的酒，就是日常的小庆祝。</p>
          <div className="hero-actions">
            <button className="button button-lime" onClick={onExplore}>找一杯今晚的酒 <ArrowDown size={17} /></button>
            <button className="hero-random" onClick={onRandom}><Dices size={18} /> 交给一点运气</button>
          </div>
          <div className="hero-footnote"><span className="tiny-line" /> 不为喝醉，只为微醺。</div>
        </div>
        <button className="hero-image" onClick={() => onOpen(cocktails[0])} aria-label="查看今日推荐内格罗尼">
          <img src={drinkImage(cocktails[0])} alt="今日推荐：内格罗尼鸡尾酒" />
          <span className="hero-image-overlay" />
          <span className="today-badge"><span /> TONIGHT'S PICK</span>
          <span className="hero-image-bottom">
            <span><span className="hero-drink-en">Negroni</span><span className="hero-drink-cn">内格罗尼 <i /> 意式苦甜的浪漫</span></span>
            <span className="hero-round-arrow"><ArrowUpRight size={22} /></span>
          </span>
          <span className="hero-image-meta"><span>{cocktails[0].abv}% <small>VOL</small></span><span>{cocktails[0].time} <small>MIN</small></span><span>经典 <small>CLASSIC</small></span></span>
        </button>
      </section>

      <section className="mood-section">
        <div className="mood-intro"><span>DRINK YOUR FEELINGS</span><h2>此刻，是什么心情？</h2></div>
        <div className="mood-list">
          {moods.map(({ name, caption, icon: Icon }) => <button key={name} onClick={() => setMood(mood === name ? null : name)} className={`mood-card ${mood === name ? 'active' : ''}`}>
            <Icon size={22} strokeWidth={1.5} /><span><strong>{name}</strong><small>{caption}</small></span>{mood === name ? <Check size={15} /> : <ChevronRight size={14} />}
          </button>)}
        </div>
      </section>

      <section className="recipes-section" id="recipe-section">
        <div className="section-title-row">
          <div><h2>{search ? '找到这些好酒' : mood ? `${mood}的酒单` : '你的微醺酒单'} <span>{String(filtered.length).padStart(2, '0')}</span></h2><p>从经典开始，找到属于你的那一杯。</p></div>
          <button className="cabinet-link" onClick={onCabinet}><PackageOpen size={17} /><span>酒柜里有什么能喝？</span><ArrowUpRight size={16} /></button>
        </div>
        <div className="filter-row">
          <div className="category-tabs" role="tablist" aria-label="按风味筛选">{categories.map((item) => <button role="tab" aria-selected={category === item} key={item} onClick={() => setCategory(item)} className={category === item ? 'active' : ''}>{item}</button>)}</div>
          <div className="base-select"><Droplets size={15} /><select value={base} onChange={(event) => setBase(event.target.value)} aria-label="按基酒筛选"><option value="">全部基酒</option>{[...new Set(cocktails.map((drink) => drink.base))].map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></div>
        </div>
        {filtered.length ? <div className="cocktail-grid">{filtered.map((drink) => <CocktailCard key={drink.id} drink={drink} favorite={favorites.includes(drink.id)} onFavorite={onFavorite} onOpen={onOpen} />)}</div> : <div className="empty-state"><Search size={33} /><h3>还没有找到这一杯</h3><p>换个酒名、基酒或风味试试看。</p><button className="button button-dark" onClick={() => { onClearSearch(); setCategory('全部'); setBase(''); setMood(null); }}>清空搜索与筛选</button></div>}
      </section>

      <section className="discovery-bottom">
        <div className="beginner-note"><span className="note-icon"><GlassWater size={27} /></span><div><span className="eyebrow">YOUR FIRST POUR</span><h3>第一次调酒，也可以很漂亮。</h3><p>从一杯金汤力开始，练习加冰、量酒和轻提吧勺。</p></div><button onClick={() => onStartLab('gin-tonic')}>试试看 <ArrowRight size={17} /></button></div>
        <div className="quote-note"><span>“</span><p>生活偶尔有点苦，<br />记得给自己加点甜。</p><small>CHEERS TO THE LITTLE THINGS.</small></div>
      </section>
      <footer className="page-footer"><span>微醺实验室 · TIPSY LAB</span><span>享受风味，也享受清醒 · 请理性饮酒</span></footer>
    </div>
  );
}

function Favorites({ favorites, onOpen, onFavorite, onBrowse }) {
  const saved = cocktails.filter((drink) => favorites.includes(drink.id));
  return <div className="simple-page page-enter">
    <div className="page-heading"><div><span className="eyebrow">SAVED FOR A GOOD DAY</span><h1>我的微醺酒单。</h1><p>喜欢的味道，值得再见面。</p></div><span className="heading-count">{String(saved.length).padStart(2, '0')}<small> 杯心动</small></span></div>
    {saved.length ? <div className="cocktail-grid">{saved.map((drink) => <CocktailCard key={drink.id} drink={drink} favorite onFavorite={onFavorite} onOpen={onOpen} />)}</div> : <div className="empty-state large-empty"><div className="empty-heart"><Heart size={40} strokeWidth={1} /></div><h2>把喜欢，留在这里。</h2><p>看到心动的酒，点一下小心心。<br />下次就不用再到处找啦。</p><button className="button button-dark" onClick={onBrowse}>去逛逛酒单 <ArrowRight size={17} /></button></div>}
    <footer className="page-footer"><span>微醺实验室 · TIPSY LAB</span><span>好酒不急，慢慢品尝。</span></footer>
  </div>;
}

function Cabinet({ inventory, onToggle, onOpen, onStartLab }) {
  const ranked = useMemo(() => cocktails.map((drink) => {
    const missing = cocktailStock[drink.id].filter((id) => !inventory.includes(id));
    return { ...drink, missing };
  }).sort((a, b) => a.missing.length - b.missing.length), [inventory]);
  const ready = ranked.filter((drink) => !drink.missing.length);
  const almost = ranked.filter((drink) => drink.missing.length === 1);
  const baseIds = inventoryItems.filter(item => item.group === '酒').map(item => item.id);
  const extras = inventoryItems.filter((item) => !baseIds.includes(item.id));

  return <div className="cabinet-page page-enter">
    <div className="page-heading"><div><span className="eyebrow">MAKE DO WITH WHAT YOU HAVE</span><h1>我的小酒柜。</h1><p>勾选手边已有的材料，看看今晚能变出什么。</p></div><span className="inventory-total"><PackageOpen size={25} /><strong>{inventory.length}<small> 件存货</small></strong></span></div>
    <div className="cabinet-layout">
      <section className="inventory-panel">
        <div className="inventory-panel-heading"><h2>盘点家里的存货</h2><span>点击添加 / 移除</span></div>
        <div className="inventory-group"><h3><span>01</span> 基酒 & 利口酒</h3><div className="inventory-grid">{inventoryItems.filter((item) => baseIds.includes(item.id)).map((item) => <InventoryToggle key={item.id} item={item} selected={inventory.includes(item.id)} onToggle={onToggle} />)}</div></div>
        <div className="inventory-group"><h3><span>02</span> 果汁、调味 & 小东西</h3><div className="inventory-grid">{extras.map((item) => <InventoryToggle key={item.id} item={item} selected={inventory.includes(item.id)} onToggle={onToggle} />)}</div></div>
        <div className="inventory-note"><Info size={16} /><p>酒柜只保存在你的浏览器里。配方匹配是家庭调酒的小参考，不必为了“集齐”而一次买齐。</p></div>
      </section>
      <aside className="cabinet-results">
        <div className="bar-shelf" aria-hidden="true">{inventoryItems.filter((item) => inventory.includes(item.id) && item.icon === 'bottle').slice(0, 5).map((item) => <InventoryIcon key={item.id} type="bottle" color={item.color} size={54} />)}{!inventory.some((id) => inventoryItems.find((item) => item.id === id)?.icon === 'bottle') && <Wine size={54} />}</div>
        <span className="eyebrow">TONIGHT'S POSSIBILITIES</span><h2>{ready.length ? `${ready.length} 杯，现在就能调。` : '第一杯，马上就有。'}</h2><p>{ready.length ? '材料已就位，就差一个想喝的你。' : '补上一两样材料，就能打开更多可能。'}</p>
        {ready.length ? <div className="ready-list">{ready.map((drink) => <button key={drink.id} className="ready-drink" onClick={() => onOpen(drink)}><img src={drinkImage(drink)} alt="" /><span><strong>{drink.name}</strong><small>{drink.en} · {drink.abv}% vol</small><em><CheckCircle2 size={11} /> 材料齐全</em></span><ArrowUpRight size={18} /></button>)}</div> : null}
        {almost.length > 0 && <div className="almost-section"><h3>再备一样，也能喝</h3>{almost.slice(0, 4).map((drink) => {
          const item = inventoryItems.find((stock) => stock.id === drink.missing[0]);
          return <button className="almost-drink" key={drink.id} onClick={() => onToggle(drink.missing[0])}><span>{drink.name}</span><span><Plus size={12} />{item?.name}</span></button>;
        })}</div>}
        {ready.length > 0 && <button className="button button-lime full-width cabinet-start" onClick={() => onStartLab(ready[0].id)}>就调这一杯 <ArrowRight size={17} /></button>}
      </aside>
    </div>
    <footer className="page-footer"><span>微醺实验室 · TIPSY LAB</span><span>家里的小酒柜，也能有大大的快乐。</span></footer>
  </div>;
}

function InventoryToggle({ item, selected, onToggle }) {
  return <button className={`inventory-item ${selected ? 'selected' : ''}`} onClick={() => onToggle(item.id)} aria-pressed={selected}><span className="inventory-check">{selected ? <Check size={12} /> : <Plus size={12} />}</span><InventoryIcon type={item.icon} color={item.color} size={35} /><span>{item.name}</span></button>;
}

function Creations({ creations, onCreate, onDelete }) {
  return <div className="simple-page page-enter"><div className="page-heading"><div><span className="eyebrow">A LITTLE EXPERIMENT, A LITTLE MAGIC</span><h1>我的灵感。</h1><p>每一杯不按常理，都是你的独家表达。</p></div><span className="heading-count">{String(creations.length).padStart(2, '0')}<small> 份灵感</small></span></div>
    {creations.length ? <div className="creations-grid">{creations.map((creation, index) => <article className="creation-card" key={`${creation.date}-${index}`}><div className="creation-visual"><CocktailVisual id={`creation-${index}`} color={creation.color} fill={Math.min(90, creation.pours.reduce((sum, item) => sum + item.amount, 0) / 1.7)} ice garnish={creation.pours.some((item) => item.type === 'garnish')} drinkId={creation.pours.some((item) => item.id === 'mint') ? 'mojito' : 'custom'} /></div><div className="creation-copy"><span className="eyebrow">HOUSE SPECIAL NO. {String(creations.length - index).padStart(2, '0')}</span><h2>{creation.name}</h2><p>{creation.taste} · 约 {creation.abv}% vol</p><div>{creation.pours.map((item) => <span key={item.key}>{item.name}<small>{item.amount ? ` ${item.amount}ml` : ' 少许'}</small></span>)}</div><button className="delete-creation" onClick={() => { if (window.confirm(`要删掉「${creation.name}」这份灵感吗？`)) onDelete(index); }}><Trash2 size={14} /> 删除这份灵感</button></div></article>)}</div> : <div className="empty-state large-empty"><div className="empty-heart"><FlaskConical size={40} strokeWidth={1} /></div><h2>下一款经典，也许来自你。</h2><p>选一款基酒，加点果汁或气泡。<br />不用循规蹈矩，跟着灵感走。</p><button className="button button-dark" onClick={onCreate}><Plus size={17} /> 创作我的第一杯</button></div>}
    <footer className="page-footer"><span>微醺实验室 · TIPSY LAB</span><span>你的味道，不必和别人一样。</span></footer>
  </div>;
}

function RecipeDetail({ drink, onClose, isFavorite, onFavorite, onStart, onShare }) {
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  useEffect(() => {
    const previousFocus = document.activeElement;
    closeRef.current?.focus();
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'Tab') {
        const focusable = [...dialogRef.current.querySelectorAll('button:not(:disabled), input, select, a[href]')].filter((element) => element.offsetParent !== null);
        const first = focusable[0];
        const last = focusable.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener('keydown', handleKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', handleKey); document.body.style.overflow = previous; previousFocus?.focus(); };
  }, []);
  return <div className="modal-backdrop" onClick={onClose}>
    <section className="recipe-detail" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="detail-title" onClick={(event) => event.stopPropagation()}>
      <button className="close-modal" ref={closeRef} onClick={onClose} aria-label="关闭配方"><X size={21} /></button>
      <div className="detail-image"><img src={drinkImage(drink)} alt={`${drink.name}鸡尾酒`} /><span className="detail-image-overlay" /><div className="detail-image-top"><span>THE ORIGINAL RECIPE</span><span>{drink.category} / {drink.base}</span></div><div className="detail-story"><span>BEHIND THE GLASS</span><p>{drink.story}</p></div></div>
      <div className="detail-content">
        <span className="eyebrow">{drink.mood}的一杯</span>
        <div className="detail-title-row"><div><h2 id="detail-title">{drink.name}</h2><span>{drink.en}</span></div><button className={`detail-heart ${isFavorite ? 'saved' : ''}`} onClick={() => onFavorite(drink.id)} aria-label={isFavorite ? '取消收藏' : '收藏配方'}><Heart size={21} fill={isFavorite ? 'currentColor' : 'none'} /></button></div>
        <p className="detail-description">{drink.description}</p>
        <div className="detail-stats"><div><Wine size={18} /><span>酒精含量<strong>{drink.abv}% vol</strong></span></div><div><Clock3 size={18} /><span>制作时间<strong>{drink.time} 分钟</strong></span></div><div><Sparkles size={18} /><span>上手难度<strong>{drink.difficulty}</strong></span></div></div>
        <div className="recipe-meta"><span><Droplets size={14} />{drink.method}</span><span><GlassWater size={14} />{drink.glass}</span>{drink.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
        <div className="ingredients-heading"><h3>准备这些</h3><span>{drink.ingredients.length} 种原料</span></div>
        <div className="detail-ingredients">{drink.ingredients.map((item) => <div key={item.name}><span className={`ingredient-dot ${item.icon}`} /><span>{item.name}{item.optional && <small>可选</small>}</span><strong>{item.amount}</strong></div>)}</div>
        <div className="ingredients-heading"><h3>调制方法</h3><span>慢慢来，会更好喝</span></div>
        <div className="detail-steps">{drink.steps.map((step, index) => <div key={step.title}><span>{String(index + 1).padStart(2, '0')}</span><p><strong>{step.title}</strong>{step.desc}</p></div>)}</div>
        <div className="detail-actions"><button className="button button-lime" onClick={() => onStart(drink.id)}><FlaskConical size={17} /> 动手调这一杯 <ArrowRight size={17} /></button><button className="button share-button" onClick={() => onShare(drink)} aria-label="分享配方"><Share2 size={18} /></button></div>
        <p className="detail-responsible">未满 18 岁请勿饮酒 · 孕妇请勿饮酒 · 酒后不开车</p>
      </div>
    </section>
  </div>;
}

export { useStoredState, Cabinet, Creations, RecipeDetail };

export default function App() {
  const [view, setView] = useState('discover');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('全部');
  const [base, setBase] = useState('');
  const [mood, setMood] = useState(null);
  const [detail, setDetail] = useState(null);
  const [labId, setLabId] = useState('negroni');
  const [favorites, setFavorites] = useStoredState('tipsy-favorites', []);
  const [inventory, setInventory] = useStoredState('tipsy-inventory', ['gin', 'whisky', 'rum', 'lemon', 'lime', 'syrup', 'soda', 'tonic', 'mint', 'ice']);
  const [creations, setCreations] = useStoredState('tipsy-creations', []);
  const [toast, setToast] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);
  const searchRef = useRef(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setView('discover');
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleShortcut);
    const drinkId = new URLSearchParams(window.location.search).get('drink');
    if (drinkId) setDetail(cocktails.find((drink) => drink.id === drinkId) || null);
    return () => { window.removeEventListener('keydown', handleShortcut); window.clearTimeout(toastTimer.current); };
  }, []);

  const notify = (message) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 3000);
  };
  const changeView = (next) => { setView(next); setMobileMenu(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const toggleFavorite = (id) => {
    const adding = !favorites.includes(id);
    setFavorites((items) => adding ? [...items, id] : items.filter((item) => item !== id));
    notify(adding ? '已收藏，下次想喝就来这里找。' : '已从收藏中移除。');
  };
  const openRandom = () => {
    const pool = cocktails.filter((drink) => drink.id !== detail?.id);
    setDetail(pool[Math.floor(Math.random() * pool.length)]);
  };
  const startLab = (id) => { setLabId(id); setDetail(null); changeView('lab'); };
  const toggleInventory = (id) => setInventory((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]);
  const shareDrink = async (drink) => {
    const url = `${window.location.origin}${window.location.pathname}?drink=${drink.id}`;
    try { await navigator.clipboard.writeText(url); notify('配方链接已复制，把微醺分享给朋友。'); }
    catch { notify('暂时无法自动复制，你可以复制浏览器地址来分享。'); }
  };
  const saveCreation = (creation) => { setCreations((items) => [creation, ...items]); notify('你的独家配方已存进「我的灵感」。'); };
  const navItems = [
    { id: 'discover', label: '探索酒单', icon: Compass },
    { id: 'lab', label: '调酒实验室', icon: FlaskConical, tag: 'PLAY' },
    { id: 'favorites', label: '我的收藏', icon: Bookmark, count: favorites.length },
    { id: 'cabinet', label: '我的酒柜', icon: PackageOpen },
    { id: 'creations', label: '我的灵感', icon: Sparkles, count: creations.length },
  ];

  return <div className="app-shell">
    <aside className={`sidebar ${mobileMenu ? 'mobile-open' : ''}`}>
      <button className="brand" onClick={() => changeView('discover')} aria-label="微醺实验室首页"><BrandMark /><span><strong>微醺<span>实验室</span></strong><small>TIPSY LAB</small></span></button>
      <div className="sidebar-divider"><span>MAKE YOUR OWN HAPPY HOUR</span></div>
      <span className="nav-section-label">小酒馆</span>
      <nav className="main-nav" aria-label="主导航">{navItems.slice(0, 2).map(({ id, label, icon: Icon, tag }) => <button key={id} className={view === id ? 'active' : ''} onClick={() => changeView(id)}><Icon size={19} strokeWidth={1.7} /><span>{label}</span>{tag && <em>{tag}</em>}</button>)}</nav>
      <span className="nav-section-label personal-label">只属于你</span>
      <nav className="main-nav" aria-label="个人导航">{navItems.slice(2).map(({ id, label, icon: Icon, count }) => <button key={id} className={view === id ? 'active' : ''} onClick={() => changeView(id)}><Icon size={19} strokeWidth={1.7} /><span>{label}</span>{count > 0 && <small>{count}</small>}</button>)}</nav>
      <div className="sidebar-bottom">
        <div className="random-card"><span className="random-doodle">✧</span><Dices size={30} strokeWidth={1.3} /><h3>选择困难？</h3><p>给今晚一点未知，<br />让运气挑一杯。</p><button onClick={openRandom}>随便来一杯 <ArrowUpRight size={15} /></button></div>
        <div className="responsible"><span>18+</span><p>微醺刚刚好<br /><small>未成年人禁止饮酒</small></p></div>
      </div>
    </aside>
    {mobileMenu && <button className="mobile-nav-backdrop" onClick={() => setMobileMenu(false)} aria-label="关闭导航" />}
    <main className="main-area">
      <header className="topbar">
        <button className="mobile-menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="打开导航">{mobileMenu ? <X size={22} /> : <Menu size={22} />}</button>
        <button className="mobile-brand" onClick={() => changeView('discover')} aria-label="首页"><BrandMark size={30} /><span>微醺实验室</span></button>
        <div className={`global-search ${search ? 'has-search' : ''}`}><Search size={18} /><input ref={searchRef} value={search} onChange={(event) => { setSearch(event.target.value); setView('discover'); }} placeholder="想喝点什么？搜酒名、基酒或风味…" aria-label="搜索酒名、基酒或风味" />{search ? <button onClick={() => setSearch('')} aria-label="清空搜索"><X size={15} /></button> : <kbd>⌘ K</kbd>}</div>
        <div className="topbar-right"><span className="evening-note"><MoonStar size={18} /><span>今晚适合<small>一杯微醺</small></span></span><span className="topbar-divider" /><button className="profile-monogram" onClick={() => changeView('creations')} aria-label="查看我的灵感">L<span>✦</span></button></div>
      </header>
      <div className="page-content">
        {view === 'discover' && <Discover onOpen={setDetail} onFavorite={toggleFavorite} favorites={favorites} onExplore={() => document.getElementById('recipe-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} onRandom={openRandom} onStartLab={startLab} search={search} onClearSearch={() => setSearch('')} category={category} setCategory={setCategory} base={base} setBase={setBase} mood={mood} setMood={setMood} onCabinet={() => changeView('cabinet')} />}
        {view === 'lab' && <Lab recipe={cocktails.find((drink) => drink.id === labId) || cocktails[0]} allRecipes={cocktails} onChangeRecipe={setLabId} onFavorite={toggleFavorite} favorites={favorites} onSaveCreation={saveCreation} />}
        {view === 'favorites' && <Favorites favorites={favorites} onOpen={setDetail} onFavorite={toggleFavorite} onBrowse={() => changeView('discover')} />}
        {view === 'cabinet' && <Cabinet inventory={inventory} onToggle={toggleInventory} onOpen={setDetail} onStartLab={startLab} />}
        {view === 'creations' && <Creations creations={creations} onCreate={() => changeView('lab')} onDelete={(index) => { setCreations((items) => items.filter((_, i) => i !== index)); notify('已删除这份灵感。'); }} />}
      </div>
    </main>
    {detail && <RecipeDetail drink={detail} onClose={() => setDetail(null)} isFavorite={favorites.includes(detail.id)} onFavorite={toggleFavorite} onStart={startLab} onShare={shareDrink} />}
    {toast && <div className="toast" role="status"><CheckCircle2 size={18} /><span>{toast}</span><button onClick={() => setToast('')} aria-label="关闭提示"><X size={14} /></button></div>}
  </div>;
}
