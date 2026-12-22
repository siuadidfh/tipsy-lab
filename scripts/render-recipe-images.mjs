// Run against the local Vite dev server after changing the glass, garnish or bar flow.
// The recipe should open instantly, with no live GPU, motion, audio or network requirement.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';

const browser = await puppeteer.launch({
  headless: true,
  executablePath:
    process.env.CHROME_PATH ||
    [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/usr/bin/google-chrome',
      '/usr/bin/chromium',
    ].find(existsSync),
});
try {
  const page = await browser.newPage();
  await page.goto(process.env.TEST_URL || 'http://127.0.0.1:5173/');
  const images = await page.evaluate(async () => {
    const { cocktails } = await import('/src/data.js');
    const { barScene, buildBarFlow } = await import('/src/components/barFlow.js');
    const { createRenderer } = await import('/src/studio/render.js');
    const { shapeFor } = await import('/src/studio/vessels.js');
    const canvas = document.createElement('canvas');
    const studio = createRenderer(canvas);
    if (!studio) throw Error('Rendering the stills requires WebGL 2');
    const image = document.createElement('canvas');
    image.width = image.height = 896;
    const ctx = image.getContext('2d', { alpha: false });
    ctx.imageSmoothingQuality = 'high';
    const size = 2 * image.width;
    const images = {};
    for (const recipe of cocktails) {
      const flow = buildBarFlow(recipe);
      const scene = barScene(recipe, flow, flow.length, 0);
      const shape = shapeFor(recipe, scene);
      // Frame each whole serve, including the fruit above the rim and the contact shadow.
      const [scale, baseline, middle] = {
        rocks: [0.303, 0.782, 0.49],
        cup: [0.26, 0.797, 0.496],
        tall: [0.218, 0.812, 0.5],
        martini: [0.237, 0.816, 0.5],
        wine: [0.237, 0.823, 0.5],
        margarita: [0.218, 0.798, 0.557],
      }[shape];
      const layout = {
        width: size,
        height: size,
        unit: size * scale,
        x: size * middle,
        y: size * (baseline - 1.58 * scale),
      };
      studio.draw({ recipe, scene, done: true }, layout, 3.6, { iceAngle: -0.36 });
      ctx.drawImage(canvas, 0, 0, image.width, image.height);
      const data = image.toDataURL('image/webp', 0.94);
      if (!data.startsWith('data:image/webp;') || data.length < 5000)
        throw Error('Empty serve: ' + recipe.id);
      images[recipe.id] = data.split(',')[1];
    }
    studio.dispose();
    return images;
  });
  const dir = new URL('../src/studio/serves/', import.meta.url);
  mkdirSync(dir, { recursive: true });
  for (const [id, image] of Object.entries(images)) {
    const bytes = Buffer.from(image, 'base64');
    writeFileSync(new URL(id + '.webp', dir), bytes);
    console.log(id, bytes.length, 'bytes');
  }
} finally {
  await browser.close();
}
