import React, { useState } from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import { storeDrinks } from './store';

const items = new Map();
const sizes = new Set([15, 30]);
for (const drink of storeDrinks) {
  for (const i of drink.ingredients) {
    if (!i.parts) continue;
    sizes.add(i.value);
    if (!items.has(i.id))
      items.set(i.id, {
        id: i.id,
        name: i.name,
        amount: i.value,
        type: i.base ? 'base' : 'mixer',
        abv: i.strength,
        can: i.can,
        carbonated: i.carbonated,
        color: i.color,
        store: true,
      });
  }
}
const amounts = [...sizes].sort((a, b) => a - b);
const shelf = [...items.values()];
const names = { mixer: '饮料', base: '酒款' };
const initial = { mixer: items.get('oolong'), base: items.get('peachCan') };

export default function CupShelf({ total, add }) {
  const [pair, setPair] = useState(initial);
  const [custom, setCustom] = useState(false);
  const choose = (id) => {
    const item = items.get(id);
    const next = { ...pair, [item.type]: item };
    // If the pair is in the book, start with its measures before the first pour.
    const known =
      !total &&
      !custom &&
      storeDrinks.find((drink) =>
        drink.ingredients.filter((i) => i.parts).every((i) => i.id === next.base.id || i.id === next.mixer.id),
      );
    if (known) {
      for (const i of known.ingredients.filter((i) => i.parts)) {
        const choice = items.get(i.id);
        next[choice.type] = { ...choice, amount: i.value };
      }
    }
    setPair(next);
  };
  return (
    <div className="cup-shelf">
      {Object.entries(names).map(([type, title]) => {
        const selected = pair[type];
        const full = total + selected.amount > 210;
        return (
          <div className="cup-pour" key={type}>
            <label>
              <select
                aria-label={'便利店' + title}
                value={selected.id}
                onChange={(e) => choose(e.target.value)}
              >
                {shelf
                  .filter((i) => i.type === type)
                  .map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name}
                    </option>
                  ))}
              </select>
              <ChevronDown size={14} />
            </label>
            <label>
              <select
                aria-label={title + '用量'}
                value={selected.amount}
                onChange={(e) => {
                  setCustom(true);
                  setPair({ ...pair, [type]: { ...selected, amount: Number(e.target.value) } });
                }}
              >
                {amounts.map((size) => (
                  <option key={size} value={size}>
                    {size} ml
                  </option>
                ))}
              </select>
              <ChevronDown size={14} />
            </label>
            <button
              type="button"
              disabled={full}
              onClick={() => add(selected)}
              title={full ? '杯内空间不足，选小一点的用量' : '倒入' + selected.name}
              aria-label={'倒入' + selected.amount + '毫升' + selected.name}
            >
              <Plus size={17} />
              倒入
            </button>
          </div>
        );
      })}
    </div>
  );
}
