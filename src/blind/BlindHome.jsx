import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, RotateCcw } from 'lucide-react';
import { cocktails } from '../data';

function drawCards(lastId) {
  const pool = cocktails.filter((drink) => drink.id !== lastId);
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 3);
}

export default function BlindHome({ active = true, onOpenRecipe, onOpenLibrary, onOpenStore }) {
  const [stage, setStage] = useState('entry');
  const [deck, setDeck] = useState([]);
  const [chosenId, setChosenId] = useState(null);
  const [status, setStatus] = useState('');
  const lastId = useRef(null);
  const focusTimer = useRef(null);
  const reduceMotion = useRef(window.matchMedia('(prefers-reduced-motion: reduce)'));
  const triggerRef = useRef(null);
  const cardRefs = useRef([]);
  const againRef = useRef(null);
  const wasOnEntry = useRef(active);
  const chosen = deck.find((drink) => drink.id === chosenId);

  useEffect(() => {
    if (stage === 'blind' && active) {
      if (chosenId) againRef.current?.focus({ preventScroll: true });
      else cardRefs.current[0]?.focus({ preventScroll: true });
    }
    const onEntry = stage === 'entry' && active;
    if (onEntry && !wasOnEntry.current) triggerRef.current?.focus({ preventScroll: true });
    wasOnEntry.current = onEntry;
  }, [stage, deck, active]);

  useEffect(() => {
    const onKey = (event) => {
      if (active && event.key === 'Escape' && stage === 'blind' && !document.querySelector('[role="dialog"]')) {
        window.clearTimeout(focusTimer.current);
        setStage('entry');
        setChosenId(null);
        setStatus('已回到入口。今晚喝什么？');
      }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); window.clearTimeout(focusTimer.current); };
  }, [stage, active]);

  const deal = () => {
    window.clearTimeout(focusTimer.current);
    setChosenId(null);
    setDeck(drawCards(lastId.current));
    setStatus('三张盲选酒单，选择一张揭晓。');
  };

  const enter = () => {
    deal();
    setStage('blind');
  };

  const reveal = (drink) => {
    if (chosenId) return;
    lastId.current = drink.id;
    setChosenId(drink.id);
    setStatus(`揭晓：${drink.name}。${drink.tags.join('、')}。可以查看配方，开始调酒。`);
    focusTimer.current = window.setTimeout(() => againRef.current?.focus({ preventScroll: true }), reduceMotion.current.matches ? 0 : 720);
  };

  return <main className={`bh-evening ${chosenId ? 'has-choice' : ''}`} aria-label="微醺，今晚喝什么">
    <header className="bh-masthead">
      <div className="bh-brand"><strong>微醺</strong><span>AFTER<br />HOURS</span></div>
      {stage === 'blind' ? <button className="bh-back" onClick={() => { window.clearTimeout(focusTimer.current); setStage('entry'); setChosenId(null); setStatus('已回到入口。今晚喝什么？'); }}>← 回到入口</button> : <div className="bh-header-tools"><button className="bh-store-shortcut" onClick={onOpenStore}>便利店快调 <ArrowUpRight size={13} /></button><button onClick={onOpenLibrary} aria-label="打开酒单与我的吧台">酒单 / 我的吧台 <ArrowUpRight size={12} /></button></div>}
    </header>

    {stage === 'entry' ? <section className="bh-entrance" aria-label="打开盲选酒单">
      <p className="bh-eyebrow">LEAVE IT TO CHANCE</p>
      <h1 className="bh-entry-title"><button className="bh-entry-trigger" ref={triggerRef} onClick={enter} aria-label="今晚喝什么？打开盲选酒单" aria-expanded="false" aria-controls="bh-blind-menu">
        <span className="bh-question"><span className="bh-line">今晚</span><span className="bh-line">喝什么<span className="bh-question-mark">？</span></span></span>
        <span className="bh-entry-action" aria-hidden="true"><span className="bh-entry-arrow"><ArrowRight size={42} strokeWidth={1.4} /></span><span>打开盲选酒单</span></span>
      </button></h1>
      <p className="bh-entry-note">不用想，交给手气。</p>
      <div className="bh-entry-baseline" aria-hidden="true" />
    </section> : <section className="bh-blind-menu" id="bh-blind-menu" aria-labelledby="bh-menu-title">
      <p className="bh-eyebrow">THE BLIND LIST</p>
      <h2 id="bh-menu-title">{chosenId ? '今晚，就这杯。' : '凭感觉，选一杯。'}</h2>
      <p className="bh-menu-note">{chosenId ? '偶尔，把口味交给意外。' : '酒名先保密。选一张，再揭晓。'}</p>
      <div className="bh-cards" aria-label="三张盲选酒单">
        {deck.map((drink, index) => <button
          key={drink.id}
          type="button"
          className={`bh-card ${chosenId === drink.id ? 'selected' : ''}`}
          disabled={Boolean(chosenId)}
          aria-label={chosenId === drink.id ? `${drink.name}，${drink.tags.join('、')}。${drink.ingredients.map((item) => item.name).join('、')}` : `翻开第 ${index + 1} 张盲选酒单`}
          onClick={() => reveal(drink)}
          ref={(node) => { cardRefs.current[index] = node; }}
        >
          <span className="bh-card-inner">
            <span className="bh-face bh-card-back" aria-hidden={chosenId === drink.id}><span className="bh-card-top"><b>0{index + 1}</b><span>AFTER HOURS</span></span><span className="bh-mystery">?</span><span className="bh-card-bottom"><span>翻开这一杯</span><span>↗</span></span></span>
            <span className="bh-face bh-card-front" aria-hidden={chosenId !== drink.id}>
              <span className="bh-drink-kicker">{drink.store ? '便利店快调 · 1 分钟' : '你今晚的一杯'}</span>
              <span className="bh-drink-name">{drink.name}</span>
              <span className="bh-drink-english">{drink.en}</span>
              <span className="bh-drink-flavor">{drink.tags.join(' · ')}</span>
              <span className="bh-drink-ingredients">{drink.ingredients.slice(0, 3).map((item) => item.name).join(' / ')}</span>
            </span>
          </span>
        </button>)}
      </div>
      <div className={`bh-menu-actions ${chosen ? 'revealed' : ''}`}>
        {chosen && <button className="bh-recipe-entry" onClick={() => onOpenRecipe(chosen)}>看看这杯怎么调 <ArrowUpRight size={17} /></button>}
        <button className="bh-again" ref={againRef} onClick={deal}><span>{chosen ? '再盲选一次' : '换一组'}</span><RotateCcw size={13} /></button>
      </div>
    </section>}
    <footer className="bh-footer"><span>A LITTLE OFF THE CLOCK.</span><span>今晚，留一点意外。</span></footer>
    <span className="bh-sr-status" role="status" aria-live="polite">{status}</span>
  </main>;
}
