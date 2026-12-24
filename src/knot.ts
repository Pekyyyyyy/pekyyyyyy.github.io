import vert from './knot.vert?raw';
import frag from './knot.frag?raw';

// A regular UV mesh. The vertex shader bends it into a trefoil.
function renderer(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, '#version 300 es\nprecision highp float;\n' + source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(shader) || 'shader');
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) || 'link');
  gl.useProgram(program);
  const rows = 300,
    cols = 96,
    uv = [],
    tris = [];
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j <= cols; j++) {
      uv.push(i / rows, j / cols);
      if (i < rows && j < cols) {
        const a = i * (cols + 1) + j,
          b = a + cols + 1;
        tris.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW);
  const coord = gl.getAttribLocation(program, 'coord');
  gl.enableVertexAttribArray(coord);
  gl.vertexAttribPointer(coord, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(tris), gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  const angles = gl.getUniformLocation(program, 'angles'),
    color = gl.getUniformLocation(program, 'finish');
  return (x: number, y: number, finish: number) => {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform2f(angles, x, y);
    gl.uniform1i(color, finish);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, tris.length, gl.UNSIGNED_SHORT, 0);
  };
}
const canvas = document.querySelector<HTMLCanvasElement>('#knot')!;
const photo = document.querySelector<HTMLImageElement>('#still')!;
const controls = document.querySelectorAll<HTMLButtonElement>('[data-finish]');
const hint = document.querySelector<HTMLElement>('#hint')!;
let finish = 0,
  x = 0.09,
  y = -0.15;
let draw: ReturnType<typeof renderer> | undefined;
const paint = () => draw?.(x, y, finish);
controls.forEach(
  (btn, i) =>
    (btn.onclick = () => {
      finish = i;
      controls.forEach((other) => other.setAttribute('aria-pressed', String(btn === other)));
      photo.src = '/knot' + i + '.webp';
      paint();
    }),
);
function fallback() {
  draw = undefined;
  photo.hidden = false;
  canvas.hidden = true;
  hint.hidden = true;
}
function init() {
  try {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
    if (!gl) return fallback();
    draw = renderer(gl);
    canvas.hidden = false;
    paint();
    photo.hidden = true;
    hint.hidden = false;
  } catch (err) {
    console.warn(err);
    fallback();
  }
}
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  fallback();
});
canvas.addEventListener('webglcontextrestored', init);
let lastX = 0,
  lastY = 0;
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  lastX = e.clientX;
  lastY = e.clientY;
};
canvas.onpointermove = (e) => {
  if (!canvas.hasPointerCapture(e.pointerId)) return;
  y += (e.clientX - lastX) * 0.009;
  x += (e.clientY - lastY) * 0.009;
  lastX = e.clientX;
  lastY = e.clientY;
  paint();
};
canvas.onkeydown = (e) => {
  if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home'].includes(e.key)) return;
  e.preventDefault();
  if (e.key === 'Home') {
    x = 0.09;
    y = -0.15;
  }
  if (e.key === 'ArrowLeft') y -= 0.15;
  if (e.key === 'ArrowRight') y += 0.15;
  if (e.key === 'ArrowDown') x += 0.15;
  if (e.key === 'ArrowUp') x -= 0.15;
  paint();
};
init();
