# 微醺 · AFTER HOURS CLUB

深夜酒吧改版：暗木色、琥珀光、实景酒杯、经典配方和吧台游戏。独立入口为 `after-hours.html`，不会与现有实验室页面的入口混用。

## 运行与导出

```sh
npm run dev
# 打开 http://127.0.0.1:5173/after-hours.html
npx vite build --config vite.nightbar.config.js
node scripts/export-nightbar.mjs
```

应用源码：`src/NightBar.jsx`、`src/nightbar.css`。

构建输出：`dist-nightbar/`。

离线页面：`deliverables/after-hours-club-v2-291c.html`，与旁边的三张 `nightbar-v2-*` 图片一起保留。

## 交互

- Negroni、Old Fashioned、Dry Martini 的筛选、配方、收藏与上酒。
- 冰杯、量酒、搅拌、装饰四阶段互动演示；完成后停留在个人吧台。
- 五骰三掷：锁定骰子、组合计分、重新开局；本机保存最佳分数。
- 三张原创和弦氛围唱片，Web Audio 合成播放、暂停、切换。
- 模态窗口支持 Escape 与键盘焦点循环；适配窄屏与减少动态效果偏好。

音乐默认关闭，留言或多人在线功能未包含在本版；没有付款或真实订单。

## 主视觉

通过内置 image_gen 生成，未使用 CLI。

项目资产：`public/images/after-hours-hero.png`。

最终生成提示词：

> Use case: photorealistic-natural. Asset type: wide website hero photograph for a sophisticated adults-only late-night cocktail bar, 1536x1024 landscape. Create a gorgeous editorial analog film photograph, close-up of one heavy crystal rocks glass containing a deep amber-red Negroni with one giant impeccably clear ice cube, expressive curling orange peel inside the rim, detailed condensation droplets. The glass is positioned at the RIGHT THIRD of the frame and occupies 55 percent of the height. It sits on a very dark burnished mahogany bar top with a dark round leather coaster and one subtly out-of-focus stainless steel jigger at far right. Background at far right is a very moody intimate authentic midnight bar, blurred liquor bottles, one warm amber lamp, burgundy undertones. LEFT HALF of the frame is nearly black, soft authentic wood and shadow, expansive completely clean negative space for white headline overlay, no extra glasses. Upper left dark negative space. Light grazes the cut glass dramatically and reflects amber and burnt-orange highlights in the wood; very high quality tactile detail, shallow depth of field, realistic camera optics, tastefully underexposed, cinematic contrast and fine 35mm film grain. Mood: grown-up, alluring, smoky atmosphere without actual smoke, expensive speakeasy, no kitsch. Color palette nearly black charcoal, espresso, amber, burgundy. Absolutely NO text, NO typography, NO illustration, NO graphic layout, NO people, NO brand logos. This is an atmospheric photograph only.
