import data from './data/gpu.csv?raw';

// 同一帧先合并两个阴影槽、两项清理，再对不同帧取分位数。父事件 Scene 只用于计算占比。
const [header, ...lines] = data.trim().split(/\r?\n/);
const fields = header.split(',').slice(3);
const frames = lines.map((line) => {
  const [shot, outline, sample, ...values] = line.split(',');
  if (values.length !== fields.length || values.some((x) => !x || !Number.isFinite(+x) || +x < 0))
    throw new Error('无效 GPU 计时数据 ' + shot + ' / ' + sample);
  const ms = Object.fromEntries(fields.map((key, index) => [key, Number(values[index])]));
  const timings: Record<string, number> = {
    角色阴影图: ms.depth0 + ms.depth1,
    前向着色与轮廓: ms.forward,
    接触阴影: ms.contactShadow,
    角色投影: ms.shadowProjection,
    描边覆盖: ms.outlineCoverage,
    间接光复制: ms.indirectCopy,
    方向遮蔽: ms.directionalOcclusion,
    主光遮挡: ms.worldShadow,
    缓冲区清理: ms.atlasClear + ms.skyClear,
  };
  const total = Object.values(timings).reduce((a, b) => a + b, 0);
  if (!(ms.scene > 0 && total > 0 && total <= ms.scene)) throw new Error('请核对角色通道与场景计时范围');
  return { shot, outline, timings, total, share: (total / ms.scene) * 100 };
});

function percentile(values: number[], p: number) {
  const sorted = [...values].sort((a, b) => a - b);
  const pos = (sorted.length - 1) * p;
  const i = Math.floor(pos);
  return sorted[i] + (pos - i) * (sorted[Math.ceil(pos)] - sorted[i]);
}

export const passes = Object.keys(frames[0].timings);
export const shots = [
  { key: 'close', name: '李织烟近景' },
  { key: 'pair', name: '双人同屏' },
].map(({ key, name }) => {
  const rows = frames.filter((x) => x.shot === key && x.outline === 'on');
  if (rows.length !== 140) throw new Error('GPU 计时样本数量不符');
  return {
    key,
    name,
    count: rows.length,
    stats: [0.5, 0.9].map((p) => ({
      share: percentile(
        rows.map((x) => x.share),
        p,
      ),
      total: percentile(
        rows.map((x) => x.total),
        p,
      ),
      times: passes.map((label) =>
        percentile(
          rows.map((x) => x.timings[label]),
          p,
        ),
      ),
    })),
  };
});

export const passIds: Record<string, number> = {
  角色阴影图: 3836,
  前向着色与轮廓: 5660,
  接触阴影: 4586,
  角色投影: 5040,
  描边覆盖: 4183,
  主光遮挡: 5023,
};

// 原始抓帧保留各分段的绘制数，合批后的次数按每个参与描边的通道提交一批折算。
export const draws = [
  { name: '角色阴影图', eid: 3836, body: 14, outline: 0 },
  { name: '描边覆盖', eid: 4183, body: 14, outline: 8 },
  { name: '角色投影', eid: 5040, body: 14, outline: 8 },
  { name: '前向着色与轮廓', eid: 5660, body: 14, outline: 8 },
].map(({ name, eid, body, outline }) => ({ name, eid, count: body + (outline > 0 ? 1 : 0) }));
