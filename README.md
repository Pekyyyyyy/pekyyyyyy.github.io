# Peky · Technical Artist

[角色渲染专项](https://pekyyyyyy.github.io/#works) · [渲染管线](https://pekyyyyyy.github.io/#pipeline)

Astro 静态页面。角色材质使用同机位的 UE 输出，渲染管线使用 RenderDoc 抓帧中各阶段的输出。图片、字体和脚本均随站点部署。

## 本地预览

使用 Node.js 24 和 npm。在仓库根目录运行 `npm ci`、`npm run dev`。提交前运行 `npm run check` 和 `npm run build`，用 `npm run preview` 检查构建结果。

## 页面与素材

- `src/projects.ts` 维护章节、字幕、分项、光向角度和事件编号。`src/components/Showcase.astro` 和 `src/showcase.ts` 负责表格、分组导航和光向切换。
- `src/components/ImageCompare.astro` 提供可复用的拖动对比、差异查看和放大功能。`before`、`after` 分别接收图片地址、标签和裁切位置。可选的 `difference` 用于差异图，`start` 和 `ratio` 控制初始分界位置和宽高比。
- `public/character` 每个 WebP 文件存放并排的 960 × 640 图像。材质图依次为 A、B、逐通道绝对差值的八倍，差值在 WebP 编码前计算。光向滑块选择九组独立输出。渲染管线每项只放两幅结果，深度和遮罩已转成可视灰度，轮廓提取图放大四倍亮度。
- 首页三叶结由 `src/knot.ts`、`src/knot.vert`、`src/knot.frag` 渲染。拖动或用方向键旋转，Home 键复位。浏览器不支持 WebGL 2 时显示预渲染图。

## 署名与发布

《明日方舟：终末地》李织烟，模型作者茶叶味香皂。角色画面仅用于个人非商业展示与交流。Space Grotesk 经 Fontsource 加载，采用 [SIL OFL 1.1](https://github.com/floriankarsten/space-grotesk/blob/master/LICENSE.txt)。

推送到 `main` 会触发 [GitHub Pages 工作流](https://github.com/Pekyyyyyy/pekyyyyyy.github.io/actions/workflows/pages.yml)。仓库只收录可公开展示的静态结果。
