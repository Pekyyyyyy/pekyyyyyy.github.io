# Peky · Technical Artist

[访问线上作品集](https://pekyyyyyy.github.io/)

中文静态作品集，使用 Astro、原生 WebGL 2 和 Canvas 2D。站内字体和封面随页面部署，视频通过链接打开哔哩哔哩。

## 本地预览

使用 Node.js 24 和 npm。在仓库根目录运行 `npm ci`，再运行 `npm run dev`。提交前可运行 `npm run check` 和 `npm run build`，用 `npm run preview` 检查构建结果。

## 更新作品

- 首页介绍、导航和布局分别在 `src/pages/index.astro`、`src/components/Layout.astro` 和 `src/styles/site.css`。
- 在 `src/projects.ts` 编辑作品信息和视频链接。封面放在 `public/<id>.webp`。
- 在 `src/pages/works/[id].astro` 为新作品接入对应详情组件。现有两个实验在 `src/components/Shadow.astro` 和 `Texture.astro`。
- 首页三叶结由 `src/knot.ts`、`src/knot.vert`、`src/knot.frag` 渲染。拖动或用方向键旋转，Home 键复位。浏览器不支持 WebGL 2 时显示预渲染图。
- 《UE5 卡通渲染》封面来自[原视频](https://www.bilibili.com/video/BV11D5HzZEoM/)时间轴预览。实验封面是独立的 Blender 示意渲染。Space Grotesk 通过 Fontsource 加载，采用 [SIL OFL 1.1](https://github.com/floriankarsten/space-grotesk/blob/master/LICENSE.txt)。

## 发布

仓库启用了 GitHub Pages 的 GitHub Actions 模式。推送到 `main` 会触发 [Pages 工作流](https://github.com/Pekyyyyyy/pekyyyyyy.github.io/actions/workflows/pages.yml)，仅部署生成的静态站点。请只提交可以公开展示的素材。
