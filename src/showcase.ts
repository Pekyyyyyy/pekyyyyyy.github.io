const works = document.querySelector<HTMLElement>('#works')!;
const chapters = works.querySelector<HTMLElement>('.chapters')!;
const tabs = Array.from(chapters.querySelectorAll<HTMLAnchorElement>('[data-tab]'));
const panels = works.querySelectorAll<HTMLElement>('.chapter');
const viewer = document.querySelector<HTMLDialogElement>('#viewer')!;
const loupe = viewer.querySelector<HTMLElement>('.loupe')!;
const divider = loupe.querySelector<HTMLInputElement>('input')!;
const modes = viewer.querySelectorAll<HTMLButtonElement>('button[data-mode]');
const light = viewer.querySelector<HTMLInputElement>('.light input')!;
let activeRow: HTMLElement | undefined;

function activate(id: string, jump = false) {
  const selected = tabs.find((t) => t.dataset.tab === id);
  if (!selected) return;
  for (const tab of tabs) {
    tab.setAttribute('aria-selected', String(tab === selected));
    tab.tabIndex = tab === selected ? 0 : -1;
  }
  for (const panel of panels) panel.hidden = panel.id !== id;
  if (jump) works.scrollIntoView({ behavior: 'instant' });
}

chapters.setAttribute('role', 'tablist');
panels.forEach((panel) => {
  panel.setAttribute('role', 'tabpanel');
  panel.tabIndex = 0;
});
tabs.forEach((tab, index) => {
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', tab.dataset.tab!);
  tab.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== tab.hash) history.pushState(null, '', tab.hash);
    activate(tab.dataset.tab!, true);
  });
  tab.addEventListener('keydown', (e) => {
    const next: Record<string, number> = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (e.key === ' ') {
      e.preventDefault();
      tab.click();
    } else if (Object.prototype.hasOwnProperty.call(next, e.key)) {
      e.preventDefault();
      const target = tabs[next[e.key]];
      target.focus({ preventScroll: true });
      target.click();
    }
  });
});
function route() {
  const hash = location.hash.slice(1);
  const target = document.getElementById(hash);
  if (target?.matches('#pipeline [data-effect]')) {
    activate('pipeline');
    target.scrollIntoView({ behavior: 'instant', block: 'start' });
    target.focus({ preventScroll: true });
  } else if (hash === 'works' || !hash) activate('hair');
  else activate(hash, true);
}
window.addEventListener('hashchange', route);
works.classList.add('ready');
route();
if (!works.querySelector('[aria-selected="true"]')) activate('hair');

// 每个文件内各幅图共用一次下载，避免拖动光向时左右图跨帧。
function file(key: string, frame?: string) {
  return '/character/' + key + (frame === undefined ? '' : '-' + frame) + '.webp';
}

function setAngle(input: HTMLInputElement, angles: string[], index: string) {
  const angle = angles[Number(index)] + '°';
  input.value = index;
  input.setAttribute('aria-valuetext', angle);
  input.closest('label')!.querySelector('output')!.value = angle;
}

function showFrame(row: HTMLElement, src: string) {
  row.querySelectorAll('img').forEach((img) => (img.src = src));
  if (row === activeRow) viewer.querySelectorAll('img').forEach((img) => (img.src = src));
}

async function changeFrame(row: HTMLElement, key: string, frame?: string) {
  const src = file(key, frame);
  row.dataset.request = src;
  row.querySelector('.inspect')!.removeAttribute('data-error');
  if (frame !== undefined) {
    const angles = row.dataset.angles!.split(',');
    setAngle(row.querySelector<HTMLInputElement>('input')!, angles, frame);
    if (activeRow === row) setAngle(light, angles, frame);
  }
  const image = new Image();
  image.src = src;
  try {
    await image.decode();
    if (row.dataset.request === src) showFrame(row, src);
  } catch {
    if (row.dataset.request === src) {
      row.querySelector<HTMLElement>('.inspect')!.setAttribute('data-error', '图像加载失败，请重试');
    }
  }
}

function setMode(mode: string) {
  loupe.dataset.mode = mode;
  loupe.querySelector('.under')!.setAttribute('aria-hidden', String(mode === 'a'));
  loupe.querySelector('.over')!.setAttribute('aria-hidden', String(mode === 'b' || mode === 'difference'));
  modes.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.mode === mode)));
  divider.hidden = mode !== 'split';
}
function split() {
  loupe.style.setProperty('--split', divider.value + '%');
  divider.setAttribute('aria-valuetext', '左图占 ' + divider.value + '%');
}
divider.addEventListener('input', split);
modes.forEach((btn) => btn.addEventListener('click', () => setMode(btn.dataset.mode!)));
light.addEventListener('input', () => {
  if (activeRow) changeFrame(activeRow, activeRow.dataset.key!, light.value);
});
viewer.querySelector('.close')!.addEventListener('click', () => viewer.close());
viewer.addEventListener('click', (event) => {
  if (event.target === viewer) {
    const r = viewer.getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      viewer.close();
  }
});
viewer.addEventListener('close', () => {
  document.documentElement.classList.remove('viewing');
  activeRow = undefined;
});

function inspect(row: HTMLElement, mode: string) {
  activeRow = row;
  const name = row.querySelector('h3')!.textContent!;
  const variant = row.querySelector('[data-variant][aria-pressed="true"]')?.textContent;
  viewer.querySelector('h3')!.textContent = [name, variant].filter(Boolean).join(' · ');
  const imgs = row.querySelectorAll('img');
  const pair = row.hasAttribute('data-pipeline');
  viewer.querySelectorAll('img').forEach((img) => (img.src = imgs[0].src));
  loupe.classList.toggle('pair', pair);
  loupe.querySelector<HTMLImageElement>('.over')!.alt = imgs[0].alt;
  loupe.querySelector<HTMLImageElement>('.under')!.alt = imgs[1].alt;
  viewer.querySelector<HTMLButtonElement>('[data-mode="difference"]')!.hidden = pair;
  viewer.querySelector('[data-mode="a"]')!.textContent = imgs[0].alt.split(' · ')[1];
  viewer.querySelector('[data-mode="b"]')!.textContent = imgs[1].alt.split(' · ')[1];
  light.closest('label')!.hidden = !row.dataset.angles;
  if (row.dataset.angles) {
    const angles = row.dataset.angles.split(',');
    light.max = String(angles.length - 1);
    setAngle(light, angles, row.querySelector<HTMLInputElement>('input')!.value);
  }
  divider.value = '50';
  split();
  setMode(mode);
  document.documentElement.classList.add('viewing');
  viewer.showModal();
  if (mode === 'split') divider.focus({ preventScroll: true });
  else viewer.querySelector<HTMLButtonElement>('[aria-pressed="true"]')!.focus({ preventScroll: true });
}

works.querySelectorAll<HTMLElement>('[data-effect]').forEach((row) => {
  const variants = row.querySelectorAll<HTMLButtonElement>('[data-variant]');
  variants.forEach((button) =>
    button.addEventListener('click', () => {
      variants.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      changeFrame(row, button.dataset.variant!);
    }),
  );
  const input = row.querySelector<HTMLInputElement>('.light input');
  if (input) {
    const warm = () => {
      row.dataset.angles!.split(',').forEach((_, n) => {
        const img = new Image();
        img.src = file(row.dataset.key!, String(n));
      });
    };
    input.addEventListener('pointerenter', warm, { once: true });
    input.addEventListener('input', () => changeFrame(row, row.dataset.key!, input.value));
  }
  row
    .querySelectorAll<HTMLButtonElement>('[data-open]')
    .forEach((btn) => btn.addEventListener('click', () => inspect(row, btn.dataset.open!)));
});
