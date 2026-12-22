export const categories = ['全部', '便利店', '经典', '清爽', '酸甜', '茶香', '果味', '浓郁'];
export const clearFilters = { category: '全部', base: '', mood: '', search: '' };
const normalize = (text) => text.normalize('NFKC').toLowerCase();
const index = new WeakMap();

function searchText(drink) {
  if (!index.has(drink)) {
    const tokens = [
      drink.name,
      drink.en,
      drink.base,
      drink.category,
      drink.flavor,
      drink.keywords,
      drink.difficulty,
      drink.mood,
      drink.method,
      drink.glass,
      ...(drink.abv <= 5 ? ['低度 低酒精'] : []),
      ...drink.tags,
      ...drink.ingredients.flatMap(({ name, aliases }) => [name, aliases]),
    ];
    index.set(drink, normalize(tokens.filter(Boolean).join(' ')));
  }
  return index.get(drink);
}

// Accept a shopping list in either order, including a phone keyboard's full-width punctuation.
export function filterDrinks(source, { category, base, mood, search }) {
  const words = normalize(search || '')
    .split(/[\s+、,，/&]+/u)
    .filter(Boolean);
  return source.filter(
    (drink) =>
      (category === '全部' || (category === '便利店' ? drink.store : drink.category === category)) &&
      (!base || drink.base === base) &&
      (!mood || drink.mood === mood) &&
      words.every((word) => searchText(drink).includes(word)),
  );
}
