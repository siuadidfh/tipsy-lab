// Use the same measures as the recipe card. Only carbonated ingredients fizz.
const bubbly = new Set(['汤力水', '苏打水', '普洛赛克起泡酒']);
const vessels = { shaker: '摇壶', mixing: '调酒杯' };

function step(kind, title, description, options) {
  return { kind, title, description, target: 1, vessel: 'glass', ...options };
}

function ice(target, vessel = 'glass', crushed = false) {
  const large = target === 1;
  const title = crushed ? '铺满碎冰' : large ? '放一块大冰' : vessel === 'shaker' ? '给摇壶加冰' : '加冰';
  const destination = vessels[vessel] || '杯中';
  const description = crushed
    ? '把碎冰分三次放入杯中，给苏打水留出空间。'
    : large
      ? '沿着杯壁轻放一块大冰，留出吧勺能转动的空隙。'
      : `把 ${target} 块冰逐块放入${destination}。${vessel === 'shaker' ? '加完就扣紧摇壶，趁冰还没化开始摇。' : '尽量用完整、结实的冰块。'}`;
  return step('ice', title, description, {
    target,
    vessel,
    iceVariant: crushed ? 'crushed' : large ? 'large' : 'cubes',
  });
}

function shake(dry = false) {
  return step(
    'shake',
    dry ? '先干摇出泡沫' : '加冰摇和',
    dry
      ? '扣紧摇壶，先不加冰。来回摇动，让蛋清和酒液充分混合。'
      : '握紧摇壶两端，有节奏地来回摇。实际调制约 10–15 秒，直到壶身冰凉。',
    { target: dry ? 6 : 8, vessel: 'shaker', dry },
  );
}

function stir(turns, vessel = 'glass') {
  return step(
    'stir',
    '贴着杯壁搅拌',
    `吧勺背贴住内壁，带着冰一起转。实际调制约 ${vessel === 'mixing' ? '20' : '15'} 秒，尝一下再决定是否继续。`,
    { target: turns, vessel },
  );
}

const lift = () => step('lift', '从杯底轻提吧勺', '让吧勺从杯底缓缓上提一次，带匀酒液，尽量保留气泡。');
const chill = (glass = '马天尼杯') =>
  step('chill', '先冰镇酒杯', `往${glass}里加冰，先放在一旁降温。稍后倒掉冰和融水。`, {
    target: 3,
    iceVariant: 'cubes',
  });
const discard = () => step('discard', '倒掉冰和融水', '倒掉冰镇用的冰块和融水，只留下冰凉的杯壁。');
const strain = (source = 'shaker') =>
  step(
    'strain',
    source === 'mixing' ? '滤入冰镇酒杯' : '双重过滤入杯',
    source === 'mixing'
      ? '用滤冰器挡住调酒杯里的冰，把清澈的酒液滤入冰镇过的马天尼杯。'
      : '壶口扣住滤冰器，杯口上方再放一层细筛。倾斜摇壶，把碎冰留在筛里。',
    { source },
  );
const garnish = (garnishName, description) =>
  step('garnish', `放上${garnishName}`, description, { garnishName });
const peel = () => [
  step('express', '轻拧橙皮', '橙色的一面朝向酒液，在杯口上方弯折橙皮，让精油落在酒面。'),
  garnish('橙皮', '用橙皮轻擦杯沿，再顺着冰块放进杯里。'),
];
const lime = () => garnish('青柠角', '把一角青柠卡在杯沿，喝之前可以按喜好轻挤一下。');

export function buildBarFlow(recipe, withEgg = true) {
  function add(name, vessel = 'glass') {
    const ingredient = recipe.ingredients.find((item) => item.name === name);
    if (!ingredient?.amount.endsWith('ml')) throw new Error(`${recipe.id} 缺少用量 · ${name}`);
    const fizz = ingredient.carbonated ?? bubbly.has(name);
    const bottled = recipe.store || fizz || ingredient.value > 60;
    const measured = recipe.store ? ingredient.parts + ' 份' : ingredient.amount;
    const description = ingredient.optional
      ? '想要厚实的泡沫就用巴氏杀菌蛋清。不加蛋清会直接进入加冰摇和。'
      : ingredient.id === 'grenadine'
        ? '沿杯壁慢慢倒入，糖浆会沉到杯底。保留渐变，不要搅拌。'
        : bottled
          ? `沿杯壁缓缓倒入 ${measured} ${name}。${fizz ? '留出一点空间，保留气泡。' : ''}`
          : `用量酒器量取 ${ingredient.amount} ${name}，倒入${vessels[vessel] || recipe.glass}。`;
    return step(fizz ? 'fizz' : 'pour', `${fizz ? '注入' : '量取'}${name}`, description, {
      ingredient,
      vessel,
      target: ingredient.value,
      ml: ingredient.value,
      optional: ingredient.optional,
      bottled,
      rate: Math.min(bottled ? 52 : 24, ingredient.value / 0.95),
    });
  }
  const tin = (name) => add(name, 'shaker');

  if (recipe.store) {
    const [first, second] = recipe.ingredients;
    return [step('cup', '打开冰杯', recipe.steps[0].desc), add(first.name), add(second.name)];
  }
  if (recipe.technique) {
    const liquids = recipe.ingredients.filter((item) => item.strength != null);
    if (recipe.technique === 'shake') {
      return [
        chill(recipe.glass),
        ...liquids.map((item) => tin(item.name)),
        ice(3, 'shaker'),
        shake(),
        discard(),
        strain(),
      ];
    }
    const flow = [];
    if (recipe.salt) flow.push(step('rim', '给杯沿滚上盐边', recipe.steps[0].desc));
    if (recipe.technique === 'chilled') flow.push(chill(recipe.glass), discard());
    else flow.push(ice(recipe.glass === '古典杯' ? 1 : 5));
    flow.push(...liquids.map((item) => add(item.name)));
    if (recipe.technique === 'stir') flow.push(stir(2));
    if (['lift', 'chilled'].includes(recipe.technique)) flow.push(lift());
    if (recipe.fruit === 'lime') flow.push(lime());
    if (recipe.fruit === 'lemon') flow.push(garnish('柠檬片', '把一片柠檬卡在杯沿。'));
    if (recipe.fruit === 'orange') flow.push(garnish('鲜橙片', '把鲜橙片沿杯壁滑入冰块之间。'));
    return flow;
  }

  switch (recipe.id) {
    case 'negroni':
      return [ice(1), add('金酒'), add('金巴利'), add('甜味美思'), stir(3), ...peel()];
    case 'whisky-sour':
      return [
        tin('波本威士忌'),
        tin('鲜柠檬汁'),
        tin('单糖浆'),
        ...(withEgg ? [tin('蛋清'), shake(true)] : []),
        ice(3, 'shaker'),
        shake(),
        ice(1),
        strain(),
        step(
          'drops',
          '点两滴苦精',
          withEgg ? '把苦精分两滴点在泡沫上，用签尖轻划出花纹。' : '在酒面点两滴苦精，添一点香料气息。',
          { target: 2 },
        ),
      ];
    case 'mojito':
      return [
        step('mint', '拍醒薄荷', '把 8 片薄荷叶放在掌心，轻拍一下再放进杯底。保留叶片的完整形状。'),
        add('青柠汁'),
        add('单糖浆'),
        add('白朗姆酒'),
        ice(3, 'glass', true),
        add('苏打水'),
        lift(),
        garnish('薄荷枝', '轻拍一株新鲜薄荷，插在碎冰和杯壁之间。'),
      ];
    case 'old-fashioned':
      return [
        step('muddle', '轻压方糖', '方糖淋上 3 滴苦精和几滴清水。用捣棒轻压，让糖慢慢化开。', { target: 5 }),
        add('波本或黑麦威士忌'),
        ice(1),
        stir(3),
        ...peel(),
      ];
    case 'espresso-martini':
      return [
        chill(),
        tin('伏特加'),
        tin('咖啡利口酒'),
        tin('现萃浓缩咖啡'),
        ice(3, 'shaker'),
        shake(),
        discard(),
        strain(),
        garnish('咖啡豆', '等咖啡泡沫浮到表面，把三颗咖啡豆轻轻放上去。'),
      ];
    case 'margarita':
      return [
        step('rim', '给杯沿滚上盐边', '用青柠擦湿冰镇杯的外沿，再让杯沿沿着浅盐盘转一圈。避免把盐带进杯里。'),
        tin('银标龙舌兰'),
        tin('君度橙酒'),
        tin('鲜青柠汁'),
        ice(3, 'shaker'),
        shake(),
        strain(),
        lime(),
      ];
    case 'gin-tonic':
      return [ice(5), add('金酒'), add('汤力水'), lift(), lime()];
    case 'dry-martini':
      return [
        chill(),
        add('干味美思', 'mixing'),
        add('干金酒', 'mixing'),
        ice(4, 'mixing'),
        stir(4, 'mixing'),
        discard(),
        strain('mixing'),
        garnish('橄榄', '用签子穿一颗橄榄，斜放在杯里。喜欢柑橘香也可改用柠檬皮。'),
      ];
    case 'aperol-spritz':
      return [
        ice(5),
        add('普洛赛克起泡酒'),
        add('阿佩罗'),
        add('苏打水'),
        lift(),
        garnish('鲜橙片', '把一片鲜橙沿杯壁滑进冰块之间。'),
      ];
    default:
      throw new Error(`没有找到调制步骤 · ${recipe.id}`);
  }
}

const colors = {
  金酒: '#c7eaff',
  金巴利: '#d82718',
  甜味美思: '#8d3023',
  波本威士忌: '#d68026',
  鲜柠檬汁: '#ffdb70',
  单糖浆: '#f4e5b2',
  蛋清: '#fff7cd',
  青柠汁: '#c8df76',
  白朗姆酒: '#d3eaff',
  苏打水: '#cbefff',
  汤力水: '#cdf4fc',
  伏特加: '#daeaff',
  咖啡利口酒: '#69311a',
  现萃浓缩咖啡: '#3c1b11',
  银标龙舌兰: '#e7eac8',
  君度橙酒: '#fac976',
  鲜青柠汁: '#eced88',
  干味美思: '#f6e6a0',
  干金酒: '#d7ebff',
  普洛赛克起泡酒: '#ffde82',
  阿佩罗: '#ff550d',
  波本或黑麦威士忌: '#de8b28',
};
const finishColors = {
  negroni: '#f04416',
  'whisky-sour': '#ffc353',
  mojito: '#c5eca1',
  'old-fashioned': '#eb8d20',
  'espresso-martini': '#572910',
  margarita: '#f7e48c',
  'gin-tonic': '#adf1ff',
  'dry-martini': '#d4f3fd',
  'aperol-spritz': '#ff7916',
};

function blend(a, b, fraction) {
  const channels = [1, 3, 5].map((i) => {
    const left = parseInt(a.slice(i, i + 2), 16);
    return Math.round(left + (parseInt(b.slice(i, i + 2), 16) - left) * fraction);
  });
  return '#' + channels.map((n) => n.toString(16).padStart(2, '0')).join('');
}

// Reconstruct each vessel from the steps. Undo, salt rims, chilled glasses and
// optional ingredients then follow the same rules as a first pass.
export function barScene(recipe, flow, index, value) {
  const action = flow[index];
  const vessel = action?.vessel || 'glass';
  const total = flow.reduce((ml, item) => ml + (item.ml || 0), 0);
  const scene = {
    vessel,
    label: vessels[vessel] || recipe.glass,
    total,
    ml: 0,
    color: recipe.color,
    ice: recipe.store ? 5 : 0,
    iceVariant: recipe.store ? 'cubes' : '',
    rim: 0,
    foam: false,
    fizz: false,
    mint: false,
    garnish: false,
    drops: 0,
    streamColor: action?.ingredient?.color || colors[action?.ingredient?.name],
    sunrise: 0,
  };
  let sourceMl = 0;
  let hasFoam = false;
  let strained = false;
  for (let i = 0; i <= index && i < flow.length; i++) {
    const item = flow[i];
    const amount = i === index ? value : item.target;
    if (!amount) continue;
    const same = item.vessel === vessel;
    if (item.ml) {
      sourceMl += amount;
      scene.color = blend(
        scene.color,
        item.ingredient.color || colors[item.ingredient.name] || recipe.color,
        amount / sourceMl,
      );
      if (same) scene.ml += amount;
      if (item.kind === 'fizz') scene.fizz = true;
      if (item.ingredient.id === 'lager') hasFoam = true;
      if (item.ingredient.id === 'grenadine') scene.sunrise = amount / item.ml;
    }
    if (item.kind === 'shake' && (item.dry || recipe.id === 'espresso-martini')) hasFoam = true;
    if (item.kind === 'strain') {
      strained = true;
      scene.ml = sourceMl * amount;
    }
    if (!same) continue;
    if (item.kind === 'ice' || item.kind === 'chill') {
      scene.ice = amount;
      scene.iceVariant = item.iceVariant;
    }
    if (item.kind === 'discard') scene.ice = 0;
    if (item.kind === 'rim') scene.rim = amount;
    if (item.kind === 'mint') scene.mint = true;
    if (item.kind === 'garnish') scene.garnish = true;
    if (item.kind === 'drops') scene.drops = amount;
  }
  scene.foam = hasFoam && (vessel === 'shaker' || strained || recipe.foam === true);
  const lastPour = flow.findLastIndex((item) => item.ml);
  if (index >= lastPour && lastPour >= 0) {
    const fraction = index > lastPour ? 1 : value / action.target;
    scene.color = blend(scene.color, finishColors[recipe.id] || recipe.color, fraction);
  }
  if (scene.sunrise) scene.color = recipe.color;
  return scene;
}
