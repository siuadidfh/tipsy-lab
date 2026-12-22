import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, ChevronRight, Download, Heart, Plus, Share2, Trash2, X } from 'lucide-react';
import { cocktailStock, cocktails, inventoryItems } from '../data';
import { downloadRecipe, phrases, responsibleNote, servingInfo } from './recipeCard';
import { InventoryIcon } from '../components/CocktailVisual';

export function Dialog({ children, onClose, className = '', labelledBy }) {
  const dialogRef = useRef(null);
  const closeCallback = useRef(onClose);
  closeCallback.current = onClose;
  useEffect(() => {
    const previousFocus = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus({ preventScroll: true });
    const onKey = (event) => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); closeCallback.current(); }
      if (event.key === 'Tab') {
        const elements = [...dialogRef.current.querySelectorAll('button:not(:disabled), input, select, a[href], summary, [tabindex="0"]')].filter((node) => node.offsetParent !== null);
        const first = elements[0];
        const last = elements.at(-1);
        if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) { event.preventDefault(); last?.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = oldOverflow; document.removeEventListener('keydown', onKey); previousFocus?.focus({ preventScroll: true }); };
  }, []);
  return <div className={`bh-modal-backdrop ${className}`} onClick={onClose}>
    <section className="bh-dialog" ref={dialogRef} role="dialog" tabIndex={-1} aria-modal="true" aria-labelledby={labelledBy} onClick={(event) => event.stopPropagation()}>
      <button className="bh-close" onClick={onClose} aria-label="关闭配方"><X size={21} /></button>
      {children}
    </section>
  </div>;
}

export function BlindRecipeDetail({ drink, resume, onClose, onStart, isFavorite, onFavorite, onShare }) {
  const [profile, setProfile] = useState(false);
  const [imageReady, setImageReady] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const photo = useRef(null);
  const sheet = useRef(null);
  const method = useRef(null);
  const flavorToggle = useRef(null);
  const readingPosition = useRef(0);
  const serving = servingInfo(drink);
  useLayoutEffect(() => {
    const el = sheet.current;
    const dialog = el.closest('[role=dialog]');
    const releaseHeight = () => {
      dialog.style.height = '';
    };
    if (profile) window.addEventListener('resize', releaseHeight);
    else releaseHeight();
    el.scrollTop = profile ? 0 : readingPosition.current;
    const measure = () => setOverflows(el.scrollHeight > el.clientHeight + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    for (const section of el.children) observer.observe(section);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', releaseHeight);
    };
  }, [profile, drink.id]);
  const toggleProfile = () => {
    if (!profile) {
      const page = sheet.current;
      const dialog = page.closest('[role=dialog]');
      readingPosition.current = page.scrollTop;
      dialog.style.height = dialog.getBoundingClientRect().height + 'px';
    }
    setProfile(!profile);
    flavorToggle.current?.focus({ preventScroll: true });
  };
  const showMethod = () => {
    method.current.focus({ preventScroll: true });
    const page = sheet.current;
    page.scrollTop += method.current.getBoundingClientRect().top - page.getBoundingClientRect().top - 14;
  };
  const save = () => {
    try {
      downloadRecipe(drink, photo.current);
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  };

  return (
    <Dialog onClose={onClose} labelledBy="bh-recipe-title" className="bh-recipe-modal concise-recipe">
      <header className="recipe-hero">
        <div className="recipe-head">
          <h2 id="bh-recipe-title">{drink.name}</h2>
          <span lang="en">{drink.en}</span>
          <button
            className="recipe-flavor"
            ref={flavorToggle}
            aria-pressed={profile}
            aria-controls="bh-recipe-content"
            title={profile ? '返回配方' : '查看风味与故事'}
            onClick={toggleProfile}
          >
            <span className="studio-sr">{profile ? '返回配方' : '查看风味与故事'}</span>
            {drink.tags.join(' · ')}
            <ChevronRight size={14} />
          </button>
        </div>
        <img
          ref={photo}
          className="recipe-serve"
          src={serving.photo}
          alt={drink.name + '成品，' + drink.glass + '。' + drink.appearance + '。'}
          width="896"
          height="896"
          onLoad={() => setImageReady(true)}
          onError={() => setSaveError(true)}
        />
      </header>
      <div
        ref={sheet}
        className={'recipe-sheet' + (overflows ? ' has-more' : '')}
        role="region"
        tabIndex={0}
        aria-label={profile ? '风味与故事' : '一杯份的材料和做法'}
        id="bh-recipe-content"
      >
        {profile ? (
          <section className="recipe-profile">
            <button onClick={toggleProfile}>
              <ArrowLeft size={16} />
              返回配方
            </button>
            <h3>风味</h3>
            <p>{drink.description}</p>
            {!drink.store && !drink.technique && <p>{drink.notes.join(' · ')}</p>}
            <small>
              {drink.base} · 约 {drink.abv}% vol · {drink.difficulty}
            </small>
            {drink.ingredients.some((i) => i.strength) && (
              <small>按{drink.ingredients.filter(i => i.strength).map(i => i.name + ' ' + i.strength + '% vol').join('、')}估算，未计融冰。酒精度以包装标注为准。</small>
            )}
            <h3>{drink.store ? '选购提示' : drink.technique ? '调制提示' : '这杯酒的故事'}</h3>
            <p>{drink.story}</p>
          </section>
        ) : (
          <>
            <section>
              <h3>
                材料 <small>{drink.store ? '1 杯份 · 杯小就按比例少倒' : '1 杯份'}</small>
                {overflows && (
                  <button className="recipe-jump" onClick={showMethod}>
                    看做法 <ArrowDown size={13} />
                  </button>
                )}
              </h3>
              <dl className="bh-recipe-ingredients">
                {serving.ingredients.map((item) => (
                  <div key={item.name}>
                    <dt>
                      {item.name}
                      {item.optional && <small>可选</small>}
                    </dt>
                    <dd>{item.parts && <span className="recipe-parts">{item.parts} 份</span>}{item.amount}</dd>
                  </div>
                ))}
              </dl>
            </section>
            <section className="recipe-method" ref={method} tabIndex={-1} aria-label="调制步骤">
              <h3>
                做法 <small>{serving.method}</small>
              </h3>
              <ol>
                {drink.steps.map((step) => (
                  <li key={step.title}>
                    {phrases(step.desc).map((part, i) => (
                      <span key={i}>{part.replace(/(\d) (ml|秒|分钟|份)/g, '$1\u00a0$2')}</span>
                    ))}
                  </li>
                ))}
              </ol>
            </section>
          </>
        )}
      </div>
      <footer className="recipe-actions">
        <div className="recipe-footer">
          <button className="bh-primary-button bh-start-recipe" onClick={() => onStart(drink.id)}>
            {resume ? '继续调制' : '互动调酒'}
            <ArrowRight size={16} />
          </button>
          <div className="bh-recipe-secondary">
            <button
              className="recipe-save"
              onClick={save}
              disabled={!imageReady}
              aria-label="保存配方图"
              title="保存配方图"
            >
              <Download size={17} />
              <span>保存配方图</span>
            </button>
            <button
              aria-pressed={isFavorite}
              onClick={() => onFavorite(drink.id)}
              title={isFavorite ? '取消收藏' : '收藏这一杯'}
            >
              <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
              <span className="studio-sr">{isFavorite ? '取消收藏' : '收藏这一杯'}</span>
            </button>
            <button onClick={() => onShare(drink)} title="复制配方链接">
              <Share2 size={17} />
              <span className="studio-sr">分享给朋友</span>
            </button>
          </div>
        </div>
        {saveError && (
          <p className="recipe-error" role="alert">
            配方图暂时无法保存，可以截屏留用。
          </p>
        )}
        <p className="bh-responsible-note">{responsibleNote}</p>
      </footer>
    </Dialog>
  );
}

export function BlindCabinet({ inventory, onToggle, onOpen, onStartLab }) {
  const ranked = useMemo(() => cocktails.map((drink) => ({ ...drink, missing: cocktailStock[drink.id].filter((id) => !inventory.includes(id)) })).sort((a, b) => a.missing.length - b.missing.length), [inventory]);
  const ready = ranked.filter((drink) => !drink.missing.length);
  const almost = ranked.filter((drink) => drink.missing.length === 1);
  const groups = ['酒', '调味', '饮料'];
  return <div className="bh-cabinet page-enter">
    <div className="bh-page-intro"><div><p className="bh-section-eyebrow">START WITH WHAT YOU HAVE</p><h1>家里有什么？</h1><p>选出来，剩下的交给酒单。</p></div><span className="bh-page-count">{inventory.length}<small> 件存货</small></span></div>
    <div className="bh-cabinet-layout"><div className="bh-stock-list">
      {groups.map((group, index) => (
        <details key={group} open={index === 0}>
          <summary><span>{['01 / 酒类', '02 / 冰、鲜果和调味', '03 / 便利店饮料'][index]}</span><ChevronDown size={16} /></summary>
          <div className="bh-stock-grid">
            {inventoryItems.filter(item => item.group === group).map(item =>
              <StockItem key={item.id} item={item} selected={inventory.includes(item.id)} onToggle={onToggle} />)}
          </div>
        </details>
      ))}
      <p className="bh-local-note">只保存在这台设备。无需为了凑齐清单，一次买很多东西。</p>
    </div><aside className="bh-cabinet-results"><p className="bh-section-eyebrow">TONIGHT'S POSSIBILITIES</p><h2>{ready.length ? `${ready.length} 杯，现在就能调。` : '再备一点，就可以了。'}</h2>
      {ready.length ? <div className="bh-ready-list">{ready.map((drink) => <button key={drink.id} onClick={() => onOpen(drink)}><span><Check size={14} /><strong>{drink.name}</strong></span><span>{drink.base} · {drink.abv}% vol <ArrowUpRight size={17} /></span></button>)}</div> : <p className="bh-no-ready">先勾选你手边的材料，再看看匹配结果。</p>}
      {almost.length > 0 && <div className="bh-almost"><h3>再备一样，也能喝</h3>{almost.slice(0, 4).map((drink) => <button key={drink.id} onClick={() => onToggle(drink.missing[0])}><span>{drink.name}</span><span>+ {inventoryItems.find((item) => item.id === drink.missing[0])?.name}</span></button>)}</div>}
      {ready.length > 0 && <button className="bh-primary-button" onClick={() => onStartLab(ready[0].id)}>就调{ready[0].name} <ArrowUpRight size={18} /></button>}
    </aside></div>
  </div>;
}

function StockItem({ item, selected, onToggle }) {
  return <button className={`bh-stock-item ${selected ? 'selected' : ''}`} onClick={() => onToggle(item.id)} aria-pressed={selected}><InventoryIcon type={item.icon} color={selected ? '#294bec' : '#7c8177'} size={31} /><span>{item.name}</span><span className="bh-stock-check">{selected ? <Check size={12} /> : <Plus size={12} />}</span></button>;
}

export function BlindCreations({ creations, onCreate, onDelete }) {
  return <div className="bh-creations page-enter"><div className="bh-page-intro"><div><p className="bh-section-eyebrow">YOUR RECIPE, YOUR RULES</p><h1>你的独家配方。</h1><p>不用循规蹈矩，喜欢就是标准。</p></div><span className="bh-page-count">{String(creations.length).padStart(2, '0')}<small> 份灵感</small></span></div>
    {creations.length ? <div className="bh-creation-list">{creations.map((creation, index) => <article key={`${creation.date}-${index}`}><div className="bh-creation-top"><span>NO. {String(creations.length - index).padStart(2, '0')}</span><span>约 {creation.abv}% vol</span></div><div className="bh-creation-name"><h2>{creation.name}</h2><p>{creation.taste}</p></div><div className="bh-creation-pours">{creation.pours.map((item) => <span key={item.key}>{item.name}<small>{item.amount ? `${item.amount} ml` : '少许'}</small></span>)}</div><button onClick={() => { if (window.confirm(`要删掉「${creation.name}」这份灵感吗？`)) onDelete(index); }} aria-label={`删除${creation.name}`}><Trash2 size={14} /> 删除</button></article>)}</div> : <div className="bh-empty creation-empty"><button className="bh-creation-plus" onClick={onCreate} aria-label="开始自由创作"><Plus size={48} strokeWidth={1} /></button><h2>调一杯，还没有名字。</h2><p>选一款基酒，加点喜欢的味道。<br />从第一次尝试开始。</p><button onClick={onCreate}>开始自由创作 <ArrowUpRight size={16} /></button></div>}
  </div>;
}
