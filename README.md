# Peky · Technical Artist

[角色渲染专项](https://pekyyyyyy.github.io/#works) · [渲染管线](https://pekyyyyyy.github.io/#pipeline) · [性能分析](https://pekyyyyyy.github.io/#performance)

Astro 静态页面。角色材质使用同机位的 UE 输出，渲染管线使用 RenderDoc 抓帧中各阶段的输出。图片、字体和脚本均随站点部署。

## 本地预览

使用 Node.js 24 和 npm。在仓库根目录运行 `npm ci`、`npm run dev`。提交前运行 `npm run check` 和 `npm run build`，用 `npm run preview` 检查构建结果。

## 页面与素材

- `src/projects.ts` 维护章节、字幕、分项、光向角度和事件编号。`src/components/Showcase.astro` 和 `src/showcase.ts` 负责表格、分组导航和放大对比。
- `public/character` 每个 WebP 文件存放并排的 960 × 640 图像。材质图依次为 A、B、逐通道绝对差值的八倍，差值在 WebP 编码前计算。光向滑块选择九组独立输出。渲染管线每项只放两幅结果，深度和遮罩已转成可视灰度，轮廓提取图放大四倍亮度。
- `src/components/Performance.astro` 和 `src/profile.ts` 从 `src/data/gpu.csv` 在构建时计算图表。下载链接指向同一份计时数据。
- 首页三叶结由 `src/knot.ts`、`src/knot.vert`、`src/knot.frag` 渲染。拖动或用方向键旋转，Home 键复位。浏览器不支持 WebGL 2 时显示预渲染图。

## 计时口径

2026-12-29 在 Radeon RX 9070 XT 上使用 UE 编辑器的 GPU Profiler，D3D12，视口 2606 × 764，内部主视图 1928 × 565。每个机位只切换李织烟的描边，交替采集开启与关闭状态。每个状态采集四组，每组 35 帧，共 560 帧。CSV 中的 `outline` 标明开关，`sample` 是各组内的样本序号。两种构图的可见范围不同，不能用耗时差推算增加一名角色的成本。

计时单位为毫秒。每帧对图形队列中互不包含的角色通道求和，两个阴影槽合为角色阴影图，两项清理合为缓冲区清理。分位数在排序后按线性插值计算。场景占比先逐帧除以同帧的 Scene 耗时，再取中位数。计时范围包含相关屏幕空间计算和离屏投影，不含基础通道、场景光照、后处理或编辑器界面。未锁定 GPU 频率，帧间存在波动。数据反映该测试视图下的通道耗时，不代表完整帧耗时或关闭角色渲染后的净节省。

绘制次数另做同机位验证。固定双人视图，按关闭、8 个分段共用 1 个实例、分用 8 个实例、再次关闭的顺序各采 5 帧。描边覆盖、角色投影和前向着色每个通道的绘制次数均为 23、31、31、23，提交图元数均为 121327、159431、159431、121327。共用材质只用于验证绘制数量，未计入耗时样本。

RenderDoc 的绘制统计来自 2026-12-28 的另一帧。按事件树中角色网格和描边材质筛选，统计四个通道下的实际绘制调用。EID 指事件组入口，父标记不重复计数。

## 署名与发布

《明日方舟：终末地》李织烟，模型作者茶叶味香皂。角色画面仅用于个人非商业展示与交流。Space Grotesk 经 Fontsource 加载，采用 [SIL OFL 1.1](https://github.com/floriankarsten/space-grotesk/blob/master/LICENSE.txt)。

推送到 `main` 会触发 [GitHub Pages 工作流](https://github.com/Pekyyyyyy/pekyyyyyy.github.io/actions/workflows/pages.yml)。仓库只收录可公开展示的静态结果。
