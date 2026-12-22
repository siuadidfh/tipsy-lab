// Bottle strengths are examples for the estimate, not product specifications.
// IDs shared with the original nine recipes keep existing cabinets compatible.
export const drinks = {
  lager:       ['淡色啤酒',     '#f7b94b', '啤酒',   4,   'can',    '啤酒 拉格 生啤 罐装啤酒 雪花 青岛 百威 beer lager'],
  peachCan:    ['白桃味预调酒', '#ffa8a4', '预调酒', 3,   'can',    '桃子 蜜桃 白桃气泡酒 锐澳 RIO 微醺 罐装鸡尾酒'],
  lemonCan:    ['柠檬味预调酒', '#faf5ab', '预调酒', 3,   'can',    '柠檬气泡酒 锐澳 RIO 微醺 罐装鸡尾酒'],
  grapeCan:    ['葡萄味预调酒', '#c396de', '预调酒', 3,   'can',    '葡萄气泡酒 锐澳 RIO 微醺 罐装鸡尾酒'],
  plum:        ['青梅酒',       '#e9ad44', '梅酒',  12,   '',       '梅子酒 果酒 umeshu'],
  redWine:     ['红葡萄酒',     '#8a1533', '葡萄酒',12,   '',       '红酒 干红 red wine'],
  whiteWine:   ['白葡萄酒',     '#f7e29b', '葡萄酒',12,   '',       '干白 white wine'],
  soju:        ['原味烧酒',     '#fafbff', '烧酒',  16,   '',       '韩国烧酒 韩式烧酒 真露 soju'],
  riceWine:    ['甜米酒',       '#fff4ce', '米酒',   5,   '',       '糯米酒 低度米酒'],
  cider:       ['苹果气泡酒',   '#ffca65', '果酒',   4,   'can',    '苹果酒 苹果西打 cider'],
  sake:        ['清酒',         '#fcf9f0', '清酒',  15,   '',       '日本酒 sake'],
  lemonade:    ['柠檬汽水',     '#f5f9ec', '', 0, 'soda', '雪碧 七喜 柠檬味汽水 sprite 7up 柠檬苏打'],
  cola:        ['可乐',         '#68210b', '', 0, 'soda', '可口可乐 百事可乐 零度 coke cola'],
  soda:        ['苏打水',       '#f5fbff', '', 0, 'soda', '原味气泡水 无糖气泡水 苏打汽水 soda'],
  grapeSoda:   ['西柚汽水',     '#ffb49b', '', 0, 'soda', '葡萄柚汽水 西柚味汽水 西柚气泡水'],
  ginger:      ['无酒精姜汁啤酒','#f9dc93', '', 0, 'soda', '姜汁汽水 姜啤 ginger beer'],
  oolong:      ['无糖乌龙茶',   '#b77726', '', 0, '', '乌龙茶 瓶装茶 纯茶 东方树叶 三得利 oolong'],
  jasmine:     ['无糖茉莉茶',   '#eada80', '', 0, '', '茉莉花茶 茉莉绿茶 无糖茶 瓶装茶 东方树叶 jasmine'],
  blackTea:    ['冰红茶',       '#c16b17', '', 0, '', '柠檬红茶 瓶装茶 康师傅 统一 iced tea'],
  orangeJuice: ['橙汁',         '#ffa021', '', 0, '', '鲜橙汁 柳橙汁 橙子 果汁 orange juice'],
  appleJuice:  ['苹果汁',       '#ffd45a', '', 0, '', '苹果 果汁 apple juice'],
  tomato:      ['番茄汁',       '#e93015', '', 0, '', '西红柿汁 蔬菜汁 果蔬汁 tomato'],
  grapefruit:  ['西柚汁',       '#ff806c', '', 0, '', '红西柚汁 葡萄柚汁 果汁 grapefruit'],
  coconut:     ['椰子水',       '#f6f9f0', '', 0, '', '椰青水 coconut water'],
  cultured:    ['乳酸菌饮料',   '#ffedd0', '', 0, '', '养乐多 益力多 味全 乳酸菌饮品 yakult'],
  whiskey:     ['威士忌',       '#d98621', '威士忌',40, '', 'highball whisky whiskey'],
  rum:         ['白朗姆酒',     '#fcfcff', '朗姆酒',40, '', '白兰姆酒 rum'],
  gin:         ['金酒',         '#f6faff', '金酒',40, '', '杜松子酒 琴酒 gin'],
  vodka:       ['伏特加',       '#f9fcff', '伏特加',40, '', 'vodka'],
  tequila:     ['银标龙舌兰',   '#faf9ed', '龙舌兰',40, '', '银龙舌兰 tequila'],
  campari:     ['金巴利',       '#d82718', '利口酒',25, '', '金巴利苦酒 campari'],
  coffee:      ['咖啡利口酒',   '#461901', '利口酒',20, '', '咖啡酒 甘露咖啡'],
  prosecco:    ['普洛赛克起泡酒','#ffe291','起泡酒',11, 'soda','气泡酒 白起泡酒 prosecco'],
  syrup:       ['单糖浆',       '#fff3ca', '', 0, '', '糖水'],
  grenadine:   ['红石榴糖浆',   '#b50823', '', 0, '', '石榴糖浆 grenadine'],
  lime:        ['鲜青柠汁',     '#dbeb8f', '', 0, '', '青柠檬汁 lime'],
  lemon:       ['鲜柠檬汁',     '#ffde7c', '', 0, '', '黄柠檬 lemon'],
};

// These keys refer to stock already in the original cabinet.
const stockIds = { whiskey: 'whisky', coffee: 'coffee-liqueur' };
const stockKey = key => stockIds[key] || key;

export function measure(id, ml) {
  const [name, color, base, strength, bubbles, aliases] = drinks[id];
  return {
    id: stockKey(id), name, value: ml, amount: ml + ' ml', color, base, strength,
    carbonated: !!bubbles, can: bubbles === 'can', aliases,
    icon: base ? 'base' : bubbles ? 'soda' : 'citrus',
  };
}

export function estimate(ingredients) {
  const liquids = ingredients.filter(it => it.strength != null);
  const total = liquids.reduce((n, item) => n + item.value, 0);
  return Math.round(10 * liquids.reduce((n, item) => n + item.strength * item.value, 0) / total) / 10;
}

export function stockFor(recipe) {
  return [...new Set(recipe.ingredients.map(item => item.id))];
}

export function extendInventory(original) {
  const more = Object.entries(drinks)
    .filter(([id]) => !original.some(item => item.id === stockKey(id)))
    .map(([id, [name, color, base, , bubbles]]) => ({
      id, name, color, icon: bubbles ? 'can' : base ? 'bottle' : 'jar',
      group: base ? '酒' : id === 'grenadine' ? '调味' : '饮料'
    }));
  const labels = original.map(item => ({
    ...item,
    name: item.id === 'ice' ? '冰块 / 冰杯' : item.name,
    group: item.icon === 'bottle' ? '酒' : ['soda', 'tonic'].includes(item.id) ? '饮料' : '调味',
  }));
  return [...labels, ...more];
}
