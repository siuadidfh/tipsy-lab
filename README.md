# 微醺 · 今晚喝什么？

基于现有「微醺实验室」完成的黑白蓝盲选版。首页保持冷白底、墨黑大字和电蓝点缀，只呈现「今晚喝什么？」与次级入口；酒单搜索、配方、调酒及个人工具进入后续页面，不再铺成仪表盘。

## 试玩

```sh
npm install
npm run dev
```

打开终端显示的本地地址，默认 `http://127.0.0.1:5173/`。

也可以直接进入 [威士忌酸](http://127.0.0.1:5173/?mix=whisky-sour)、[内格罗尼](http://127.0.0.1:5173/?mix=negroni)、[金汤力](http://127.0.0.1:5173/?mix=gin-tonic) 或 [自由创作](http://127.0.0.1:5173/?mix=free)。使用 `?drink=酒款id` 查看配方，使用 `?mix=酒款id` 打开调酒台。

用浏览器打开 [离线完整版](deliverables/tipsy-blind-play-a83f.html) 即可试玩。页面内置了图形和音效，无需启动服务器。

## 便利店和家用酒单

打开 [便利店快调](http://127.0.0.1:5173/?menu=store) 可以直接挑 24 款冰杯饮品。[全部酒单](http://127.0.0.1:5173/?menu=all) 还有原有的 9 款和新增的 12 款家用配方。点酒名会先打开配方，随时可以看成品、买材料和照着步骤制作。

- 便利店款每杯用两种饮品和一个食用冰杯。酒名下列出购物清单，配方按倒入顺序注明份数和毫升数。比如 [白桃乌龙](http://127.0.0.1:5173/?drink=peach-oolong) 先倒 1 份无糖乌龙茶，再沿杯壁加 2 份白桃味预调酒。杯子小就按相同比例少倒。
- 可以搜「啤酒＋雪碧」「RIO 白桃」「养乐多」等多个关键词。常见品牌名作为搜索别名，配方不限定品牌。便利店和超市各自的供货会有不同。
- 「自由创作」的「便利店」选项可以单独选饮品和酒。首次倒入前，已收录的组合会带出建议用量。可以手动调整后另存为自己的配方。
- 在「我的酒柜」勾选现有的酒、饮料和冰杯，可以看到能做的配方。添加冰块或冰杯都能匹配冰杯饮品。
- 适合存进手机相册的 [24 款速查图](deliverables/tipsy-store-guide.png) 和 [便利店配方图合集](deliverables/tipsy-store-cards.zip) 均可离线看。

## 照着酒单调一杯

打开 [古典配方](http://127.0.0.1:5173/?drink=old-fashioned) 就能看到成品、每杯用量、杯型、用时和四步做法。屏幕放不下全部内容时，点「看做法」可直接跳到步骤。点酒名下方的风味词可以查看酒款介绍，再点「返回配方」继续读。

「保存配方图」把整张配方存成 PNG，屏幕外的内容也会保留。可直接下载 [古典配方图](deliverables/tipsy-old-fashioned-recipe.png) 或 [45 款配方图合集](deliverables/tipsy-recipe-cards.zip)。给其他人发配方时，如果使用本地地址或离线文件，可以直接发图片。

想在屏幕上模拟操作时，点「互动调酒」。

[观看约 23 秒的威士忌酸有声演示](deliverables/tipsy-whisky-sour-demo.mp4)，从量酒、干摇和加冰摇和，一直到双重过滤和滴入苦精。画面与音轨均录自离线版。

原始视觉原型见 [after-hours-blind.html](after-hours-blind.html)。

## 已实现

- **极简盲选入口** 从 45 款中随机发三张，每轮不重复，每次只揭晓一张。下一轮排除上次选中的酒。
- **完整主路径**：今晚喝什么 → 三张匿名卡 → 翻牌揭晓 → 查看配方 → 互动调酒 → 完成，回到同一张揭晓卡。
- **45 款配方** 各有成品图、原料、用量、风味、酒精度参考及完整步骤。
- **互动调酒** · 每杯包含 3–10 个动作，实际用量和器具跟随步骤变化。可暂停、重做当前动作、返回上一步或重新开始。
- **渐进式搜索页**：支持酒名、英文名、基酒、原料、风味搜索，以及分类、基酒和心情筛选。
- **自由创作**：搭配基酒、果汁、气泡和装饰，实时估算酒精度，为原创配方命名并保存。
- **我的酒柜**：勾选现有材料，显示“现在就能调”与“再备一样就能调”的酒。
- **收藏与灵感**：收藏喜欢的酒，保存和删除原创作品。
- **链接分享**：复制配方链接，通过 `?drink=酒款id` 直接打开指定配方。
- **移动端与无障碍**：窄屏揭晓后仅保留选中卡片，支持键盘焦点、Escape、弹窗焦点循环与减少动态效果。

## 怎样动手调

每次只显示当前动作和用量。直接操作画面里的器具，也可以使用蓝色按钮。右上角的书本图标可打开材料、做法和风味，关闭后保留当前用量。「…」菜单里可以查看本步提示、重做这步、退回上一步或重新开始。

调酒台通过 WebGL 2 实时绘制玻璃折射、金属反光、冰块、酒流和装饰。浏览器不支持 WebGL 2 或图形上下文暂时丢失时，页面自动切换为 SVG 图形。手势、用量和声音仍可使用。

| 动作 | 鼠标或触屏 | 键盘 |
| --- | --- | --- |
| 揭盖、放冰、压糖、轻拍薄荷、拧橙皮、滴苦精 | 点杯子或操作按钮 | 回车 |
| 倒入、注入气泡、过滤 | 按住画面或按钮，上滑减速、下滑加速。松手暂停，到量自动停 | 按住空格或回车 |
| 搅拌、滚盐边 | 围着杯子画圈，两个方向都可以 | 按左右方向键，每次四分之一圈 |
| 干摇、加冰摇和 | 按住摇壶左右来回移动 | 交替按左右方向键 |
| 轻提吧勺 | 从杯底向上拖 | 按向上方向键 |
| 放入装饰 | 拖到杯口或轻点放入 | 回车 |

可点按辅助按钮完成画圈、摇壶和提勺。配方卡写的是实际调制方法，互动页缩短了摇和、搅拌等动作的演示时间。配方用量按标注的液体毫升数相加，不包括融冰、装饰和少量苦精。威士忌酸可跳过蛋清和干摇，成品从 120 ml 变为 105 ml。

声音从第一次操作开始，使用调酒台右上角的开关静音或恢复。音量、声像和播放速度跟随动作变化。浏览器若不支持 Web Audio，界面仍可操作。现场录音、剪辑方式和许可详见 [音效说明](src/audio/README.md)。

家用版本参考国际调酒师协会的 [自由古巴](https://iba-world.com/iba-cocktail/cuba-libre/)、[龙舌兰日出](https://iba-world.com/iba-cocktail/tequila-sunrise/)、[代基里](https://iba-world.com/iba-cocktail/daiquiri/)、[帕洛玛](https://iba-world.com/iba-cocktail/paloma/) 等酒谱，并为家庭场景调整了部分配比、杯型与装饰。威士忌酸参考 [干摇方法](https://www.liquor.com/recipes/whiskey-sour/)。便利店款是供尝试的自拟搭配。

## 数据

酒单由 `src/data.js` 汇总。新增配方按示例酒精度和液体体积估算，未计融冰。酒类的示例度数可在配方的风味页查看，实际以包装标注为准。收藏、酒柜和原创配方沿用原有的 `tipsy-*` localStorage 键，声音偏好保存在 `tipsy-bar-sound`。这些数据只保存在本地浏览器。

调酒为互动体验，酒精度仅为估算。未成年人请勿饮酒，酒后不开车。

## 文件

- `src/blind/BlindHome.jsx`：极简入口、三张卡与翻牌状态。
- `src/blind/BlindApp.jsx`：页面切换、主路径、搜索快捷键及本地数据操作。
- `src/blind/BlindPages.jsx` 管理成品配方卡、酒柜与灵感页。
- `src/menu/Library.jsx` 与 `filters.js` 管理酒单、搜索、分类和组合筛选。
- `src/menu/store.js` 和 `classics.js` 存放新增配方。`pantry.js` 管理饮品名称、别名、示例酒精度、气泡属性和酒柜映射。
- `src/menu/CupShelf.jsx` 在自由创作中复用便利店配方和份量。
- `src/blind/recipeCard.js` 为配方卡与下载的图片提供一致的单杯用量、做法和成品图。
- `src/blind.css`：已确认视觉的 React 迁移及后续页面主题。
- `src/components/Lab.jsx` 与 `ImmersiveMixer.jsx` 管理调酒、自由创作和完成页。
- `src/components/barFlow.js` 生成每款酒的动作，分别计算酒杯、调酒杯和摇壶中的内容物。
- `src/studio/` 处理器皿几何、光照和实时动画，`controller.js` 调度绘制与图形恢复。
- `src/components/BarScene.jsx` 提供 SVG 备用画面，`BarTools.jsx` 处理手势和键盘操作。
- `src/components/useBarAudio.js` 配合 `src/audio/` 处理本地声音。
- `src/bar.css` 负责桌面、手机和减少动态效果的样式。
- `scripts/export-full-blind.mjs`：完整功能离线导出，不修改原视觉导出脚本。

## 构建与导出

```sh
npm run build
npm run preview
npm run export:blind
npm run export:guide
```

`npm run export:guide` 将全部便利店配方和本地成品图合成为一张手机速查图。

`dist/` 可部署为静态站点。`npm run export:blind` 会重新构建并将 CSS、JavaScript、45 张成品图、声音和站点图标内嵌为 `deliverables/tipsy-blind-play-a83f.html`。

修改杯型、酒色或装饰后，保持 Vite 开发服务器运行，执行 `npm run render:recipes`，再重新导出。该命令通过调酒台的渲染器将每款酒的完成状态保存为 `src/studio/serves/` 下的 WebP 图片。使用者打开配方卡时无需启动 WebGL 或音频。

## 浏览器验证

保持开发服务器运行，然后执行：

```sh
npm run test:ui
npm run test:menu
npm run test:ui:legacy
npm run test:recipes
npm run test:bar
npm run test:studio
```

也可以通过 `TEST_URL` 验证离线文件：

```sh
TEST_URL="file:///完整路径/deliverables/tipsy-blind-play-a83f.html" npm run test:ui
TEST_URL="file:///完整路径/deliverables/tipsy-blind-play-a83f.html" npm run test:menu
TEST_URL="file:///完整路径/deliverables/tipsy-blind-play-a83f.html" npm run test:recipes
TEST_URL="file:///完整路径/deliverables/tipsy-blind-play-a83f.html" npm run test:bar
TEST_URL="file:///完整路径/deliverables/tipsy-blind-play-a83f.html" npm run test:studio
```

测试覆盖盲选、去重与排除上次结果、配方与焦点恢复、复制链接、按配方调酒、返回原揭晓卡、组合搜索与筛选、酒柜匹配、原创配方保存、刷新、移动端与分享链接。

`npm run test:menu` 检查购物清单、份量和比例、品牌别名、缩略图加载、触摸试玩、返回时的列表位置、酒柜以及自选快调组合。

`npm run test:recipes` 禁用 3D 和音频，逐款验证成品图、用量、做法、PNG 下载、风味页和小屏跳转。需要保留 45 张配方图时，执行 `RECIPE_CARDS=./deliverables/cards npm run test:recipes` 并使用空的输出目录。

`npm run test:bar` 会在真实浏览器中操作 45 款酒及无蛋清分支，并通过 Web Audio 分析器检查声音输出、松手停声、静音持久化、操作中断与无音频支持时的表现。设置 `BAR_SHOTS=/tmp/tipsy-bar` 可保存逐步截图。

`npm run test:studio` 需要支持 WebGL 2 的浏览器。它从画布读取像素，检查配方切换、用量保留、上下文丢失与恢复、九种屏幕尺寸和横竖屏布局，最后禁用 WebGL 2 调完一杯内格罗尼。

浏览器需为 Chrome 或 Chromium，可通过 `CHROME_PATH` 指定可执行文件。新版测试截图位于 `/tmp/blind-app-*.png`。

旧版实验室仅作为兼容入口保留：`http://127.0.0.1:5173/?app=lab`。默认首页始终是新确认的黑白蓝盲选版。

视觉原型与交互说明见 [AFTER-HOURS-BLIND.md](AFTER-HOURS-BLIND.md)。
