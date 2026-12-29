export const github = 'https://github.com/Pekyyyyyy';

export interface Effect {
  title: string;
  text: string;
  images: [key: string, variant?: string][];
  labels?: [string, string];
  eid?: number;
  angles?: number[];
  initial?: number;
}

export const groups: { id: string; title: string; items: Effect[] }[] = [
  {
    id: 'hair',
    title: '头发',
    items: [
      {
        title: '双色染发',
        text: '从底图颜色算出两种发色的混合比例，染色后仍保留发束原有的深浅纹理。',
        images: [['hair-dye']],
      },
      {
        title: '发束明暗',
        text: '用冷蓝色铺出头发暗部，再用遮罩逐束控制阴影深浅。',
        images: [
          ['hair-cool', '暗部铺色'],
          ['hair-lock', '发束遮罩'],
        ],
      },
      {
        title: '刘海双层高光',
        text: '两组独立的方向偏移与高光指数控制亮带的位置和宽度。主高光根据视角和高光响应查询二维颜色表，次高光根据发色着色。',
        images: [
          ['hair-lobe', '主高光'],
          ['hair-secondary', '次高光'],
        ],
      },
      {
        title: '发丝细节',
        text: '用条纹贴图切分主高光，按视角调色。视线越贴近发面，边缘越亮。',
        images: [
          ['hair-stripe', '高光条纹'],
          ['hair-edge', '边缘提亮'],
        ],
      },
    ],
  },
  {
    id: 'face',
    title: '面部',
    items: [
      {
        title: '肤色校正',
        text: '分通道调整肤色冷暖，再整体抬亮，保留脸颊原有的色差。',
        images: [['face-tint']],
      },
      {
        title: '明暗分区',
        text: '暗部单独染暖，避免肤色发灰。用阈值定位明暗交界，过渡宽度控制软硬。',
        images: [
          ['face-shadow', '暗部调色'],
          ['face-ramp', '明暗交界'],
        ],
      },
      {
        title: '面部距离场 SDF',
        text: '将主光方向转换到头部局部空间，按光照方向混合左右距离场，控制鼻影和脸颊的明暗形状。',
        images: [['sdf']],
        labels: ['法线明暗', '面部距离场 SDF'],
        angles: [-104, -79, -53, -26, 2, 26, 53, 79, 104],
        initial: 0,
      },
      {
        title: '额发投影',
        text: '沿主光方向偏移采样头发深度，与脸部深度比较，让刘海投影随光照方向移动。额发投影采用四点深度比较，先分别判断遮挡关系，再对可见度插值，避免背景深度混入发丝边缘。',
        images: [['bang']],
        labels: ['关闭额发投影', '开启额发投影'],
        angles: [-70, -53, -35, -17, 1, 17, 35, 53, 70],
        initial: 1,
      },
    ],
  },
  {
    id: 'eyes',
    title: '眼睛',
    items: [
      {
        title: '虹膜渐变',
        text: '按虹膜高度混合上下两种颜色，再用底图遮罩给局部纹理补上青色。',
        images: [
          ['eyes-gradient', '上下渐变'],
          ['eyes-tint', '局部染色'],
        ],
      },
      {
        title: '虹膜视差',
        text: '根据切线空间视线方向偏移虹膜底图，偏移量向外圈衰减，让虹膜边缘保持贴合。',
        images: [['eyes-parallax']],
      },
      {
        title: '眼神光',
        text: '亮点按视向独立定位，不跟随虹膜偏移。压暗眼睑下方，衬出眼神光。',
        images: [
          ['eyes-glint', '亮点定位'],
          ['eyes-lid', '眼睑压暗'],
        ],
      },
    ],
  },
  {
    id: 'gear',
    title: '衣装',
    items: [
      {
        title: '衣褶明暗',
        text: '用遮罩局部调整明暗分界，同一处衣褶，亮面保留底色，暗面偏蓝。',
        images: [
          ['gear-tint', '暗部调色'],
          ['gear-ramp', '明暗分界'],
        ],
      },
      {
        title: '衣料高光',
        text: '引入相机朝向，调整高光位置。法线贴图让亮带沿布纹起伏。',
        images: [
          ['gear-specular', '高光位置'],
          ['gear-normal', '布纹法线'],
        ],
      },
      {
        title: '金属与配色',
        text: '用金属度遮罩分开扣件与布料的反射，将青绿纹样叠入背饰底色。',
        images: [
          ['gear-metal', '金属反射'],
          ['gear-accent', '纹样配色'],
        ],
      },
      {
        title: '织物各向异性',
        text: '从网格切线构造两条垂直的织纹轴，用各向异性 GGX 替换遮罩区域内的普通高光。两个方向的投影取平方，使镜像 UV 翻转时仍能保持高光形状一致。',
        images: [
          ['gear-anisotropy', '各向异性'],
          ['gear-fresnel', '掠射反射'],
        ],
      },
    ],
  },
  {
    id: 'shadow',
    title: '阴影与描边',
    items: [
      {
        title: '角色自阴影',
        text: '从主光方向比较表面深度，让衣领在肩部产生随光移动的投影。',
        images: [['self']],
        labels: ['关闭角色投影', '开启角色投影'],
        angles: [-80, -61, -39, -20, 1, 20, 39, 61, 80],
        initial: 4,
      },
      {
        title: '受光描边',
        text: '通过反壳外扩生成轮廓，从对应部位的底图取色，让线条明暗随主光变化。',
        images: [['edge']],
        labels: ['黑色描边', '受光描边'],
        angles: [-96, -73, -47, -24, 1, 24, 47, 73, 96],
        initial: 3,
      },
    ],
  },
  {
    id: 'pipeline',
    title: '渲染管线',
    items: [
      {
        title: '表面信息',
        text: '将底色和法线分别写入缓冲区，为后续光照提供表面信息。',
        images: [['pass-2040']],
        eid: 2040,
        labels: ['表面底色', '表面法线'],
      },
      {
        title: '角色阴影图',
        text: '从主光方向单独绘制角色阴影图，记录沿光线最先遇到的表面。',
        images: [['pass-3836']],
        eid: 3836,
        labels: ['相机深度', '主光深度'],
      },
      {
        title: '描边覆盖',
        text: '单独标记外扩描边覆盖的像素，避免线条在衣领上多投一层阴影。',
        images: [['pass-4183']],
        eid: 4183,
        labels: ['表面底色', '描边覆盖'],
      },
      {
        title: '接触阴影',
        text: '沿主光方向追踪屏幕深度，跳过描边，保留发束间的细小遮挡。',
        images: [['pass-4586']],
        eid: 4586,
        labels: ['描边覆盖', '接触可见性'],
      },
      {
        title: '主光遮挡',
        text: '复用引擎的虚拟阴影贴图，获取主光可见性。',
        images: [['pass-5023']],
        eid: 5023,
        labels: ['接触可见性', '主光可见性'],
      },
      {
        title: '角色投影',
        text: '将表面投回角色阴影图比较深度，用两个通道分别保存原生和局部阴影。',
        images: [['pass-5040']],
        eid: 5040,
        labels: ['原生阴影 R', '局部阴影 G'],
      },
      {
        title: '场景直接光',
        text: '延迟光照读取法线和阴影，先算出场景与角色的直接光。',
        images: [['pass-5499']],
        eid: 5499,
        labels: ['表面底色', '延迟光照'],
      },
      {
        title: '角色前向着色',
        text: '只重绘与已有深度吻合的角色表面，按部位重算主光，保留已有间接光。',
        images: [['pass-5660']],
        eid: 5660,
        labels: ['延迟光照', '角色前向着色'],
      },
      {
        title: '轮廓着色',
        text: '外扩背面通过深度测试后单独着色，只更新轮廓颜色，保留原有深度。',
        images: [['pass-6051']],
        eid: 6051,
        labels: ['提取描边 ×4', '描边合成'],
      },
      {
        title: '环境反射',
        text: '在主光着色后合成环境反射，观察金属扣件上的亮斑变化。',
        images: [['pass-6070']],
        eid: 6070,
        labels: ['合成前', '环境反射'],
      },
      {
        title: '色调映射',
        text: '把高动态范围的光照映射到屏幕，同时看清白发亮带与深色衣褶。',
        images: [['pass-6884']],
        eid: 6884,
        labels: ['环境反射', '色调映射'],
      },
    ],
  },
];
