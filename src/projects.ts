export const github = 'https://github.com/Pekyyyyyy';
export const reel = 'https://www.bilibili.com/video/BV11D5HzZEoM/';
export const projects = [
  {
    id: 'toon',
    title: 'UE5 卡通渲染',
    kind: '角色渲染',
    tools: 'Unreal Engine 5 · HLSL',
    summary: '从背面描边到面部 SDF，观察同一角色在光源移动时的轮廓、发影和面部明暗。',
  },
  {
    id: 'pcss',
    title: 'PCSS 软阴影',
    kind: '交互实验',
    tools: 'Shadow Lab · Canvas',
    summary: '阴影为什么在接触处锐利，远离物体后逐渐变软？改变遮挡物的高度和光源大小，观察半影宽度。',
  },
  {
    id: 'bc1',
    title: 'BC1 纹理压缩',
    kind: '交互实验',
    tools: 'Texture Lab · Canvas',
    summary: '一块 4 × 4 的纹理只有四种可选颜色。给渐变加上黄色笔触，看看哪些颜色会在压缩后消失。',
  },
] as const;
