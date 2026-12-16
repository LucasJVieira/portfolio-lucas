// Cartas dos hábitos (Como.astro). No toque não existe hover: tocar vira a carta e tocar de novo desvira.
export {};
const cartas = [...document.querySelectorAll<HTMLElement>('.hgrid .hb')];
if (matchMedia('(hover: none)').matches) {
  for (const c of cartas) {
    c.setAttribute('role', 'button');
    c.addEventListener('click', () => {
      const virou = c.classList.toggle('virada');
      if (virou) for (const o of cartas) if (o !== c) o.classList.remove('virada');
    });
    // Depois da primeira virada, a espiada da entrada não se repete.
    c.addEventListener('transitionend', (e) => {
      if (e.propertyName === 'transform' && (e.target as Element).classList.contains('hb-in')) c.classList.add('ja-virou');
    });
  }
}
