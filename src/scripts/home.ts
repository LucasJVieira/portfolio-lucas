// Interações da home, sem dependências.
// 1. Linhas do hero (fallback da grade viva) endireitam conforme o scroll.
// (O menu em pílula agora fica em motion.ts.)
// 3. Textura quadriculada da cortina de IA segue o mouse (só com ponteiro fino).

const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const linhas = [...document.querySelectorAll<SVGPathElement>('.linhas path[data-n]')].map((el) => ({
  el,
  n: el.dataset.n!.split(',').map(Number),
  x: el.dataset.eixo === 'x',
}));

function caminho(n: number[], x: boolean, t: number) {
  const m = x ? (n[0] + n[6]) / 2 : (n[1] + n[7]) / 2;
  const p = n.map((v, i) => (v + ((((i % 2 === 0) === x) ? m : v) - v) * t).toFixed(1));
  return `M ${p[0]} ${p[1]} C ${p[2]} ${p[3]}, ${p[4]} ${p[5]}, ${p[6]} ${p[7]}`;
}

let ultimo = -1;
let quadro = 0;
function aoRolar() {
  quadro = 0;
  const y = window.scrollY;
  if (reduz) return;
  const b = Math.min(1, Math.max(0, y / 560));
  const t = 1 - Math.pow(1 - b, 3);
  if (Math.abs(t - ultimo) < 0.004) return;
  ultimo = t;
  for (const l of linhas) l.el.setAttribute('d', caminho(l.n, l.x, t));
}
window.addEventListener('scroll', () => { if (!quadro) quadro = requestAnimationFrame(aoRolar); }, { passive: true });
// Primeira leitura no próximo quadro, junto com o layout que o navegador já ia fazer (sem recalcular no meio do carregamento).
quadro = requestAnimationFrame(aoRolar);

const grade = document.querySelector<HTMLElement>('.hgrid');
if (grade && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let q = 0;
  grade.addEventListener('mousemove', (e) => {
    const card = (e.target as Element).closest<HTMLElement>('.hb');
    if (!card || q) return;
    q = requestAnimationFrame(() => {
      q = 0;
      const r = card.getBoundingClientRect();
      grade.style.setProperty('--mx', `${Math.round(e.clientX - r.left)}px`);
      grade.style.setProperty('--my', `${Math.round(e.clientY - r.top)}px`);
    });
  });
}
