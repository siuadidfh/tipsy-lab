import { measure, estimate } from './pantry.js';

// The ingredient sequence is the shopping list, the ratio and the order of the two pours.
// Carbonated drinks go last, except where both cans are already sparkling.
function cup(id, name, en, first, second, a, b, category, notes, color, shade, tip, taste, unit = 180 / (a + b)) {
  const left = { ...measure(first, a * unit), parts: a };
  const right = { ...measure(second, b * unit), parts: b };
  const drinks = [left, right];
  const base = drinks.find(it => it.base);
  const foam = second === 'lager';
  const bubbles = drinks.some(it => it.carbonated);
  const tags = notes.split(' ');
  const ingredients = [...drinks, { id: 'ice', name: '食用冰杯', amount: '1 个', value: 1, icon: 'ice' }];
  const firstVerb = left.carbonated ? '先沿冰块慢慢倒入' : '先倒入';
  const secondVerb = foam ? '沿杯壁慢慢加' : right.carbonated ? '沿杯壁缓缓倒入' : '再倒入';
  const last = foam ? '泡沫升起时停一下，给杯口留出空间。'
    : bubbles ? '杯口留一指空位，别摇晃。' : '托住杯底，轻转两下混匀。';
  return {
    id, name, en, base: base.base, store: true, category, tags, flavor: tags[0], notes: tags,
    difficulty: '零门槛', time: 1, abv: estimate(ingredients), method: '直接倒', glass: '冰杯',
    mood: category === '茶香' ? '午后放空' : foam ? '好友小聚' : bubbles ? '下班之后' : '独处时刻',
    color, foam, density: shade[1], appearance: '透明冰杯装着' + shade[0] + '的酒液和冰块' +
      (foam ? '，表面浮着一层啤酒泡沫' : bubbles ? '，杯壁上有细小气泡' : ''),
    description: taste, story: tip,
    keywords: '便利店 便利商店 超市 小卖部 快调 冰杯 免工具 新手 简单 方便 两种饮料 速调 ' + (bubbles ? '气泡' : ''),
    ingredients,
    steps: [
      { title: '打开冰杯', desc: '打开冰杯。' + tip, type: 'cup' },
      { title: '先倒' + left.name, desc: firstVerb + ' ' + a + ' 份' + left.name + '。', type: left.carbonated ? 'fizz' : 'pour' },
      { title: '再加' + right.name, desc: secondVerb + ' ' + b + ' 份' + right.name + '。' + last, type: right.carbonated ? 'fizz' : 'pour' },
    ],
  };
}

export const storeDrinks = [
  cup('lemon-shandy', '柠檬啤酒', 'Lemon Shandy', 'lemonade', 'lager', 1, 1, '清爽',
    '柠檬 麦香 气泡', '#f7c544', ['浅金色', .04],
    '雪碧、七喜都能用，啤酒选清淡的拉格。', '柠檬汽水带出麦芽的甜，收尾还留着一点啤酒的苦。'),
  cup('peach-oolong', '白桃乌龙', 'Peach Oolong', 'oolong', 'peachCan', 1, 2, '茶香',
    '白桃 茶香 轻甜', '#ee9c55', ['蜜桃琥珀色', .07],
    '乌龙茶选无糖的，白桃罐本身就有甜味。', '先闻到熟桃香，咽下去才有乌龙茶的回甘。'),
  cup('plum-soda', '青梅苏打', 'Plum Soda', 'plum', 'soda', 1, 3, '清爽',
    '青梅 酸甜 气泡', '#f5ce62', ['浅蜂蜜色', .015],
    '选有气泡的无糖苏打水，避开额外加糖的。', '清亮的气泡托着青梅的果酸，尾调有淡淡的杏香。'),
  cup('grapefruit-soju', '西柚烧酒', 'Grapefruit Soju', 'soju', 'grapefruit', 1, 3, '酸甜',
    '西柚 微苦 果酸', '#ff806f', ['珊瑚粉色', .67],
    '选原味烧酒，西柚汁挑带果肉的。', '果肉带来厚度，柚皮般的微苦留在舌尖。'),
  cup('wine-cola', '红酒可乐', 'Kalimotxo', 'redWine', 'cola', 1, 1, '浓郁',
    '可乐 莓果 焦糖', '#8b2133', ['深酒红色', .25],
    '用干红配普通可乐，想少些甜味就用零度。', '红葡萄酒的果味碰上焦糖气泡，有一点黑樱桃的感觉。'),
  cup('coconut-rice', '椰子米酒', 'Coconut Rice Wine', 'riceWine', 'coconut', 1, 2, '清爽',
    '椰香 米香 柔和', '#f9e8bb', ['淡米白色', .41],
    '用能直接喝的瓶装甜米酒，椰子水选原味。', '入口像淡淡的椰青，米酿的清甜慢慢浮上来。'),
  cup('orange-beer', '鲜橙啤酒', 'Orange Radler', 'orangeJuice', 'lager', 1, 2, '果味',
    '鲜橙 麦香 酸甜', '#ffa41b', ['橙黄色', .43],
    '橙汁先在原瓶里轻晃均匀，啤酒保持冰凉。', '鲜橙的甜酸和啤酒泡沫一起入口，口感比柠檬啤酒更饱满。'),
  cup('grape-jasmine', '葡萄茉莉', 'Grape Jasmine', 'jasmine', 'grapeCan', 1, 1, '茶香',
    '葡萄 茉莉 花香', '#bb85ad', ['淡紫粉色', .1],
    '选无糖茉莉茶，葡萄味预调酒用带气泡的。', '葡萄的甜香之后，茉莉花的香气慢慢散开。'),
  cup('plum-oolong', '梅子乌龙', 'Umeshu Oolong', 'plum', 'oolong', 1, 3, '茶香',
    '梅子 焙茶 回甘', '#cc7722', ['深琥珀色', .08],
    '选焙火味重一点的无糖乌龙，梅香会更明显。', '烘焙茶香压住甜味，酸梅的余味很长。'),
  cup('cultured-soju', '多多烧酒', 'Yogurt Soju', 'soju', 'cultured', 1, 4, '酸甜',
    '乳酸 奶香 轻甜', '#f9e5bf', ['乳白色', 1.09],
    '用一小瓶 100 ml 乳酸菌饮料，烧酒只需它的四分之一。', '清甜的乳酸味占主导，口感圆润，适合喜欢酸甜口的人。', 25),
  cup('lemon-iced-tea', '柠檬冰茶', 'Lemon Iced Tea', 'blackTea', 'lemonCan', 1, 2, '茶香',
    '柠檬 红茶 甜香', '#e3892f', ['橙茶色', .11],
    '冰红茶本身有糖，买低糖版也合适。', '冰红茶的熟果香和柠檬气泡叠在一起，清甜里带一点涩。'),
  cup('white-spritzer', '白葡萄苏打', 'Wine Spritzer', 'whiteWine', 'soda', 1, 1, '清爽',
    '白葡萄 清冽 气泡', '#fae9a3', ['淡稻草色', .025],
    '白葡萄酒选干白，苏打水选原味有气的。', '把白葡萄的花果香拉长，气泡细，收口偏干。'),
  cup('red-eye', '番茄啤酒', 'Red Eye', 'tomato', 'lager', 1, 2, '浓郁',
    '番茄 咸鲜 麦香', '#ef4d1b', ['番茄红色', .89],
    '选带一点盐的番茄汁，先在原瓶里晃匀。', '番茄的酸鲜和啤酒微苦相衬，泡沫下是浓厚的果蔬口感。'),
  cup('peach-coconut', '白桃椰青', 'Peach Coconut', 'coconut', 'peachCan', 1, 2, '果味',
    '白桃 椰青 清甜', '#ffbeb1', ['浅桃粉色', .15],
    '买透明的椰子水，乳白色椰奶会盖过桃香。', '白桃香气很轻，椰子水带出一点柔和的甜。'),
  cup('apple-plum', '苹果梅酒', 'Apple Umeshu', 'plum', 'appleJuice', 1, 3, '果味',
    '苹果 青梅 蜜香', '#f7ac2e', ['金苹果色', .13],
    '苹果汁选不另外加糖的，青梅酒已有甜味。', '梅子的酸让苹果更爽脆，尾调像一小勺蜂蜜。'),
  cup('wine-iced-tea', '红酒冰茶', 'Red Wine Iced Tea', 'redWine', 'blackTea', 1, 2, '茶香',
    '红茶 莓果 酸甜', '#aa3831', ['红茶色', .16],
    '选果味轻盈的干红，配柠檬味冰红茶。', '红茶与红葡萄酒都有一点涩，柠檬的甜酸让收口更干净。'),
  cup('jasmine-sake', '茉莉清酒', 'Jasmine Sake', 'sake', 'jasmine', 1, 2, '茶香',
    '茉莉 米香 清淡', '#e7db86', ['淡黄绿色', .016],
    '用普通清酒配无糖茉莉茶，两瓶提前冷藏。', '清酒的米香很轻，茉莉花的香气更突出。'),
  cup('orange-soju', '橙汁烧酒', 'Orange Soju', 'soju', 'orangeJuice', 1, 3, '果味',
    '柳橙 果肉 酸甜', '#ff9415', ['亮橙色', .95],
    '用原味烧酒，橙汁选果汁含量高的。', '酸甜的橙汁保留了果肉感，尾调利落。'),
  cup('grape-pomelo', '葡萄西柚', 'Grape & Grapefruit', 'grapefruit', 'grapeCan', 1, 2, '酸甜',
    '葡萄 西柚 微苦', '#e3608c', ['莓粉色', .33],
    '西柚汁选红心的，颜色会更亮。', '葡萄香在前，西柚的清苦在后，气泡把厚重感带走。'),
  cup('summer-red', '夏日红酒', 'Tinto de Verano', 'redWine', 'lemonade', 1, 1, '酸甜',
    '柠檬 红果 气泡', '#c22344', ['宝石红色', .08],
    '干红搭配柠檬汽水，雪碧或七喜都合适。', '柑橘气泡让红酒的莓果味更轻快，和红酒可乐是两种口感。'),
  cup('apple-oolong', '苹果乌龙', 'Cider Oolong', 'oolong', 'cider', 1, 2, '茶香',
    '苹果 乌龙 微涩', '#e6a837', ['茶金色', .08],
    '选含酒精的苹果气泡酒，搭配无糖乌龙。', '青苹果的清脆和乌龙的轻涩交替出现，尾调有茶香。'),
  cup('lemon-coconut', '椰青柠檬', 'Coconut Lemon', 'coconut', 'lemonCan', 1, 1, '清爽',
    '柠檬 椰青 气泡', '#f6efae', ['淡柠檬色', .08],
    '优先选无额外加糖的椰子水。', '柠檬的清香裹着椰青微甜，口感轻，气泡柔和。'),
  cup('apple-white', '苹果白葡萄', 'Apple White Wine', 'whiteWine', 'appleJuice', 1, 2, '果味',
    '苹果 白葡萄 清甜', '#f2cd73', ['浅金黄色', .09],
    '干白和苹果汁都先冷藏，果汁选清澈型。', '白葡萄酒带着酸度，苹果汁柔化了它的棱角。'),
  cup('oolong-beer', '乌龙啤酒', 'Oolong Beer', 'oolong', 'lager', 1, 2, '茶香',
    '乌龙 麦香 微苦', '#c98618', ['琥珀色', .08],
    '选清香型无糖乌龙和淡色拉格，避免两边都偏苦。', '茶叶的回甘接住啤酒花的苦，麦香停在最后。'),
];
