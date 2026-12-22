import { estimate, measure } from './pantry.js';

const garnish = {
  lime: ['lime', '青柠角', '1 角'],
  orange: ['orange', '鲜橙片', '1 片'],
  lemon: ['lemon', '柠檬片', '1 片'],
};

// Household versions. The declared technique also drives the interactive sequence.
function classic({ id, name, en, pours, category, flavor, color, density = .06, glass = '高球杯',
  technique = 'lift', fruit, salt = false, description, tip, appearance, steps, keywords = '' }) {
  const liquids = pours.map(([key, ml]) => measure(key, ml));
  const ingredients = [...liquids];
  const rocks = glass === '古典杯';
  const shake = technique === 'shake';
  const chill = technique === 'chilled';
  if (salt) ingredients.push({ id: 'salt', name: '海盐', amount: '少许', icon: 'garnish' });
  if (fruit) {
    const [id, name, amount] = garnish[fruit];
    ingredients.push({ id, name, amount, icon: 'garnish' });
  }
  const ice = shake ? '冰杯、摇酒各一份' : chill ? '冰镇酒杯用' : rocks ? '1 块' : '满杯';
  ingredients.push({ id: 'ice', name: rocks ? '大冰块' : '冰块', amount: ice, icon: 'ice' });
  const tags = flavor.split(' ');
  return {
    id, name, en, ingredients, base: liquids[0].base || liquids[1].base,
    category, flavor: tags[0], tags, notes: tags, keywords, color, density, glass, technique, fruit, salt,
    difficulty: shake ? '进阶' : '入门', time: shake ? 5 : (salt || technique === "sunrise" ? 4 : 3),
    method: shake ? '摇和' : technique === 'stir' ? '搅拌' : technique === 'sunrise' ? '分层' : '直调',
    abv: estimate(ingredients), mood: shake ? '微醺派对' : rocks ? '独处时刻' : fruit ? '好友小聚' : '下班之后',
    description, story: tip, appearance,
    steps: steps.map(([title, desc]) => ({ title, desc })),
  };
}

export const moreClassics = [
  classic({
    id: 'whisky-highball', name: '威士忌高球', en: 'Whisky Highball', category: '清爽',
    pours: [['whiskey', 45], ['soda', 135]], fruit: 'lemon', keywords: '嗨棒 嗨波 ハイボール whiskey highball',
    color: '#edc168', flavor: '麦香 柠檬 气泡', appearance: '浅琥珀色酒液里升起气泡，杯沿卡着柠檬片',
    description: '气泡带出麦芽香，杯沿的柠檬让收口更清爽。', tip: '先把苏打水和杯子一起冰凉。打开苏打水后尽快倒入，气泡更足。',
    steps: [
      ['放冰', '高球杯里加满冰块，苏打水提前冷藏。'],
      ['加酒', '倒入 45 ml 威士忌。'],
      ['加气泡', '沿杯壁缓缓加入 135 ml 苏打水。'],
      ['轻提', '用长勺从杯底轻提一次，杯沿放一片柠檬。'],
    ],
  }),
  classic({
    id: 'cuba-libre', name: '自由古巴', en: 'Cuba Libre', category: '经典',
    pours: [['rum', 50], ['lime', 10], ['cola', 120]], fruit: 'lime', keywords: '朗姆可乐 自由古巴',
    color: '#893919', density: .24, flavor: '可乐 青柠 焦糖', appearance: '冰块间是深棕色气泡酒，杯口点缀青柠角',
    description: '先是可乐的焦糖香，然后是青柠的酸和白朗姆的甘蔗味。', tip: '新鲜青柠汁能提亮可乐的甜味。挤汁时留一角放在杯口。',
    steps: [
      ['放冰', '把高球杯装满冰块。'],
      ['加酒', '先倒白朗姆酒，再加鲜青柠汁。'],
      ['加可乐', '沿杯壁慢慢倒入冰可乐。'],
      ['点缀', '用长勺从底部轻提一次，杯沿卡上青柠角。'],
    ],
  }),
  classic({
    id: 'screwdriver', name: '螺丝刀', en: 'Screwdriver', category: '果味',
    pours: [['vodka', 40], ['orangeJuice', 120]], technique: 'stir', keywords: '伏特加橙汁 柳橙伏特加',
    color: '#ffa819', density: .87, flavor: '鲜橙 果肉 清甜', appearance: '明亮的橙黄色酒液围着冰块，杯壁带有水珠',
    description: '橙汁是主角，果肉的微酸让这杯喝起来更饱满。', tip: '伏特加和橙汁按一比三调。用同一个小杯量，家里没有量酒器也能做。',
    steps: [
      ['放冰', '高球杯加满冰，橙汁先在原瓶内晃匀。'],
      ['加酒', '倒入 1 份伏特加。'],
      ['加橙汁', '倒入 3 份橙汁。'],
      ['搅匀', '用长勺贴杯壁搅至颜色均匀。'],
    ],
  }),
  classic({
    id: 'tequila-sunrise', name: '龙舌兰日出', en: 'Tequila Sunrise', category: '果味',
    pours: [['tequila', 45], ['orangeJuice', 90], ['grenadine', 15]], fruit: 'orange', technique: 'sunrise',
    color: '#ffa625', density: .72, flavor: '红石榴 鲜橙 甜润', appearance: '橙黄色的酒液从杯底泛起石榴红，冰块间夹着橙片',
    description: '上层是明亮的橙汁，下层的石榴糖浆更甜，像一抹朝霞。', tip: '红石榴糖浆沉到杯底后不要搅。若想喝得均匀，可以在拍完照后再拌开。',
    steps: [
      ['加冰', '高球杯里加满冰块。'],
      ['铺底色', '先倒入龙舌兰，再加入橙汁。'],
      ['做渐变', '贴着杯壁慢慢倒入红石榴糖浆，让它沉底，不搅拌。'],
      ['点缀', '在冰块和杯壁之间滑入一片鲜橙。'],
    ],
  }),
  classic({
    id: 'moscow-mule', name: '莫斯科骡子', en: 'Moscow Mule', category: '清爽',
    pours: [['vodka', 45], ['lime', 10], ['ginger', 120]], fruit: 'lime', keywords: '莫斯科驴子 姜汁伏特加',
    color: '#edd785', density: .23, flavor: '姜辣 青柠 气泡', appearance: '浅金色酒液冒着气泡，杯中有冰块，杯沿放一角青柠',
    description: '青柠先带来酸度，紧接着是姜味汽水的辛辣。', tip: '买瓶身标注无酒精的姜汁啤酒。家里用普通高杯就能做。',
    steps: [
      ['加冰', '在高球杯中装满冰块。'],
      ['加酒', '倒入伏特加和鲜青柠汁。'],
      ['注入气泡', '沿杯壁慢慢倒入冰镇无酒精姜汁啤酒。'],
      ['点缀', '从杯底轻提一下长勺，再放上青柠角。'],
    ],
  }),
  classic({
    id: 'paloma', name: '帕洛玛', en: 'Paloma', category: '酸甜',
    pours: [['tequila', 50], ['lime', 5], ['grapeSoda', 100]], fruit: 'lime', salt: true, keywords: '帕洛马 鸽子',
    color: '#ffa48c', density: .21, flavor: '西柚 青柠 咸鲜', appearance: '淡珊瑚色气泡酒，杯口围着盐边和青柠角',
    description: '入口有一点盐，接着是西柚的清苦和柑橘香。', tip: '这个版本把盐留在杯沿。选粉红西柚汽水，颜色会更漂亮。',
    steps: [
      ['做盐边', '用青柠角擦湿杯口外沿，轻滚一圈海盐。'],
      ['加冰和酒', '装满冰块，倒入龙舌兰和鲜青柠汁。'],
      ['加汽水', '沿杯壁倒入冰镇西柚汽水。'],
      ['点缀', '长勺从杯底轻提一次，杯沿卡上青柠角。'],
    ],
  }),
  classic({
    id: 'black-russian', name: '黑俄罗斯', en: 'Black Russian', category: '浓郁',
    pours: [['vodka', 50], ['coffee', 20]], technique: 'stir', glass: '古典杯',
    color: '#633115', density: .58, flavor: '咖啡 烘焙 浓甜', appearance: '大冰块浸在深咖啡色酒液里，边缘透出琥珀色',
    description: '咖啡利口酒带出浓厚的烘焙与焦糖味，酒感明显。', tip: '用一块大冰慢慢降温，搅拌到杯壁冰凉就停。',
    steps: [
      ['放冰', '在古典杯里轻放一块大冰。'],
      ['加酒', '倒入 50 ml 伏特加。'],
      ['加咖啡酒', '加入 20 ml 咖啡利口酒。'],
      ['降温', '用勺子沿杯壁缓慢搅拌约 15 秒。'],
    ],
  }),
  classic({
    id: 'garibaldi', name: '金巴利橙汁', en: 'Garibaldi', category: '果味',
    pours: [['campari', 45], ['orangeJuice', 120]], technique: 'stir', fruit: 'orange', keywords: '加里波第 加里波迪',
    color: '#ff5017', density: .85, flavor: '柑橘 苦甜 草本', appearance: '橙红色酒液围住冰块，一片鲜橙贴着杯壁',
    description: '橙汁的甜和金巴利的草本苦味交织，像一勺带果皮的橘子酱。', tip: '橙汁的甜度会影响苦味，优先选成熟甜橙榨的汁。',
    steps: [
      ['放冰', '将高球杯装满冰块。'],
      ['加酒', '倒入金巴利。'],
      ['加橙汁', '将橙汁晃匀，缓缓倒在冰上。'],
      ['点缀', '用勺子沿杯壁轻轻搅匀，再放入鲜橙片。'],
    ],
  }),
  classic({
    id: 'mimosa', name: '含羞草', en: 'Mimosa', category: '果味',
    pours: [['orangeJuice', 75], ['prosecco', 75]], technique: 'chilled', glass: '葡萄酒杯', keywords: '橙汁起泡酒 香槟橙汁',
    color: '#ffbf32', density: .46, flavor: '鲜橙 轻盈 气泡', appearance: '金橙色酒液在高脚杯里冒出细泡，杯中不留冰块',
    description: '橙汁和起泡酒各一半，入口是清爽的果香和细小的气泡。', tip: '这里用普通葡萄酒杯。两种饮品先冷藏，冰块只用来冰镇杯子。',
    steps: [
      ['冰镇', '在葡萄酒杯里放入冰块降温，倒掉冰和融水。'],
      ['倒橙汁', '倒入 75 ml 冰橙汁。'],
      ['加酒', '沿杯壁慢慢倒入等量的起泡酒。'],
      ['混匀', '用长勺从底部轻提一下，保留气泡。'],
    ],
  }),
  classic({
    id: 'daiquiri', name: '代基里', en: 'Daiquiri', category: '酸甜',
    pours: [['rum', 60], ['lime', 20], ['syrup', 15]], technique: 'shake', glass: '马天尼杯', keywords: '得其利 黛绮丽 戴吉利',
    color: '#f1ea9c', density: .36, flavor: '青柠 甘蔗 酸甜', appearance: '高脚杯中是淡黄绿色酒液，滤去了冰块',
    description: '白朗姆酒的甘蔗香、青柠的酸和一点甜，味道清亮。', tip: '在家可以用糖浆省掉溶糖这一步。白糖和水按等重化开、放凉就是单糖浆。',
    steps: [
      ['冰杯', '在马天尼杯里放冰块，先搁在一旁降温。'],
      ['加料', '把白朗姆酒、鲜青柠汁和单糖浆倒入摇壶。'],
      ['加冰摇和', '加足冰块，扣紧摇壶，用力摇 10–15 秒。'],
      ['滤入杯中', '倒掉杯里的冰和融水，用滤冰器和细筛滤入酒液。'],
    ],
  }),
  classic({
    id: 'john-collins', name: '约翰柯林斯', en: 'John Collins', category: '清爽',
    pours: [['gin', 45], ['lemon', 30], ['syrup', 15], ['soda', 60]], glass: '柯林杯', fruit: 'lemon', keywords: '约翰科林斯 柠檬金酒',
    color: '#fff1a0', density: .19, flavor: '柠檬 杜松 气泡', appearance: '细高杯中是浅黄色气泡酒，杯边插着柠檬片',
    description: '像一杯带着杜松香气的柠檬汽水，酸甜平衡。', tip: '用同一个小杯量金酒、柠檬汁、糖浆和苏打水，依次是 3 份、2 份、1 份和 4 份。',
    steps: [
      ['放冰', '把柯林杯或手边的高杯装满冰块。'],
      ['调酸甜', '依次倒入金酒、鲜柠檬汁和单糖浆。'],
      ['加气泡', '沿杯壁慢慢倒入冰镇苏打水。'],
      ['点缀', '用长勺从底部轻提一下，杯沿卡上柠檬片。'],
    ],
  }),
  classic({
    id: 'salty-dog', name: '咸狗', en: 'Salty Dog', category: '酸甜',
    pours: [['vodka', 40], ['grapefruit', 120]], technique: 'stir', salt: true, fruit: 'lime', keywords: '盐犬 咸狗鸡尾酒',
    color: '#ff9482', density: .7, flavor: '西柚 盐边 微苦', appearance: '杯中是粉橘色西柚酒，杯口有白色盐边和青柠角',
    description: '盐边先碰到嘴唇，再尝到西柚的酸和轻微的苦。', tip: '用浅盘装少量细盐，让盐只落在杯口外侧，酒液就不会太咸。',
    steps: [
      ['做盐边', '用青柠角擦湿杯口外沿，再在海盐上滚一圈。'],
      ['放冰', '装满冰块，别碰掉杯沿的盐。'],
      ['加酒和果汁', '倒入伏特加和西柚汁，比例为 1 比 3。'],
      ['点缀', '用长勺轻轻搅匀，杯沿放上青柠角。'],
    ],
  }),
];
