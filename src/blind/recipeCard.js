const photos = import.meta.glob('../studio/serves/*.webp', { eager: true, import: 'default' });
export const responsibleNote = '18+ · 理性饮酒 · 酒后不开车';
export const phrases = (text) => text.match(/[^。，！]+[。，！]?/gu);

export const servePhoto = drink => photos['../studio/serves/' + drink.id + '.webp'];

export function servingInfo(drink) {
  return {
    photo: servePhoto(drink),
    ingredients: drink.ingredients.map(({ name, amount, optional, parts }) => ({
      name: name === '蛋清' ? '巴氏杀菌蛋清' : name,
      amount,
      parts,
      optional,
    })),
    method: drink.store ? '冰杯直调 · 约 1 分钟' : drink.glass + ' · ' + drink.method + ' · 约 ' + drink.time + ' 分钟',
  };
}

// Layout in logical pixels and measure before allocating the final canvas.
// Keep a quantity with its unit and avoid punctuation at the start of a line.
function wrapInstruction(ctx, text, width) {
  const tokens = text.match(/(?:\d+(?:[–.-]\d+)?\s*(?:ml|秒|分钟|份)?|[a-zA-Z]+|.)[。，、！：？）]*/gu);
  const wrap = (parts, limit) => {
    const lines = [];
    let line = '';
    for (const token of parts) {
      if (line && ctx.measureText(line + token).width > limit) {
        lines.push(line.trim());
        line = '';
      }
      line += token;
    }
    if (line.trim()) lines.push(line.trim());
    return lines;
  };
  const lines = wrap(tokens, width);
  if (lines.length === 1) return lines;
  const clauses = phrases(text);
  const target = ctx.measureText(text).width / lines.length;
  const fits = (rows) =>
    rows.length === lines.length && rows.every((row) => ctx.measureText(row).width <= width);
  for (const extra of [16, 45, width]) {
    const byPhrase = wrap(clauses, Math.min(width, target + extra));
    if (fits(byPhrase)) return byPhrase;
  }
  const balanced = wrap(tokens, Math.min(width, target + 17));
  return fits(balanced) ? balanced : lines;
}

export function downloadRecipe(drink, photo) {
  if (!photo?.naturalWidth) throw Error('Missing recipe image');
  const { ingredients, method } = servingInfo(drink);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const width = 412;
  const pad = 26;
  const headerHeight = 210;
  const scale = 3;
  const font = (size, weight) =>
    weight +
    ' ' +
    size +
    'px -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.font = font(15, 400);
  const steps = drink.steps.map((step) => wrapInstruction(ctx, step.desc, width - 2 * pad - 31));
  const rowHeight = 36;
  const firstRow = headerHeight + 77;
  const methodHeading = firstRow + ingredients.length * rowHeight + 26;
  const instructionsTop = methodHeading + 40;
  const footer = instructionsTop + steps.reduce((total, lines) => total + 25 * lines.length + 11, 0) + 5;
  const height = footer + 55;
  canvas.width = scale * width;
  canvas.height = scale * height;
  ctx.scale(scale, scale);
  const ink = '#202320';
  const soft = '#626967';
  const label = (value, x, y, size = 15, weight = 400, color = ink, align = 'left') => {
    ctx.font = font(size, weight);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(value, x, y);
  };
  const divider = (y) => {
    ctx.fillStyle = '#dfe2e1';
    ctx.fillRect(pad, y, width - pad * 2, 2 / scale);
  };
  ctx.fillStyle = '#fcfcfa';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(photo, width - headerHeight, 0, headerHeight, headerHeight);
  const fade = ctx.createLinearGradient(0, 0, width, 0);
  fade.addColorStop(0, '#f4f6f4');
  fade.addColorStop(0.49, '#f7f8f7');
  fade.addColorStop(0.57, '#f7f8f700');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, width, headerHeight);
  label(drink.name, pad, 76, 31, 650);
  label(drink.en, pad, 112, 15, 400, soft);
  label(drink.tags.join(' · '), pad, 153, 13, 450, soft);
  label('材料', pad, headerHeight + 36, 19, 620);
  label(drink.store ? '1 杯份 · 杯小就按比例少倒' : '1 杯份', pad + 53, headerHeight + 37, 13, 400, soft);
  ingredients.forEach((item, i) => {
    const y = firstRow + i * rowHeight;
    label(item.name, pad, y);
    if (item.optional) label('可选', pad + ctx.measureText(item.name).width + 8, y, 12, 400, soft);
    if (item.parts) label(item.parts + ' 份', width - pad - 65, y, 14, 500, '#294bec', 'right');
    label(item.amount, width - pad, y, 15, 520, ink, 'right');
    divider(y + 18);
  });
  label('做法', pad, methodHeading, 19, 620);
  label(method, pad + 53, methodHeading + 1, 13, 400, soft);
  let y = instructionsTop;
  steps.forEach((lines, i) => {
    label(String(i + 1).padStart(2, '0'), pad, y, 13, 550, '#294bec');
    for (const line of lines) {
      label(line, pad + 31, y);
      y += 25;
    }
    y += 11;
  });
  divider(footer);
  label('微醺   AFTER HOURS', pad, footer + 26, 11, 600);
  label(responsibleNote, width - pad, footer + 26, 11, 400, soft, 'right');
  // Synchronous to keep the download in the original user gesture on phones.
  const link = document.createElement('a');
  link.download = '微醺-' + drink.name + '-配方.png';
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  link.remove();
}
