const works = document.querySelector<HTMLElement>('#works')!;
const chapters = works.querySelector<HTMLElement>('.chapters')!;
const tabs = Array.from(chapters.querySelectorAll<HTMLAnchorElement>('[data-tab]'));
const panels = works.querySelectorAll<HTMLElement>('.chapter');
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

works.querySelectorAll<HTMLElement>('[data-effect]').forEach((row) => {
  const variants = row.querySelectorAll<HTMLButtonElement>('[data-variant]');
  const light = row.querySelector<HTMLInputElement>('.light input');
  const angles = row.dataset.angles?.split(',');
  const status = row.querySelector<HTMLElement>('.load-message')!;
  let latest = 0;

  async function changeFrame(src: string) {
    const ticket = ++latest;
    const image = new Image();
    image.src = src;
    status.textContent = '';
    row.setAttribute('aria-busy', 'true');
    try {
      await image.decode();
      if (ticket !== latest) return;
      row.querySelectorAll<HTMLImageElement>('image-compare img').forEach((img) => (img.src = src));
    } catch {
      if (ticket === latest) status.textContent = '图像加载失败，请重试';
    } finally {
      if (ticket === latest) row.removeAttribute('aria-busy');
    }
  }

  variants.forEach((button) =>
    button.addEventListener('click', () => {
      variants.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      changeFrame(file(button.dataset.variant!));
    }),
  );

  if (light && angles) {
    const key = row.dataset.key!;
    light.addEventListener(
      'pointerenter',
      () => {
        angles.forEach((_, i) => {
          const image = new Image();
          image.src = file(key, String(i));
        });
      },
      { once: true },
    );
    light.addEventListener('input', () => {
      const angle = angles[light.valueAsNumber] + '°';
      light.setAttribute('aria-valuetext', angle);
      row.querySelector('output')!.value = angle;
      changeFrame(file(key, light.value));
    });
  }
});
