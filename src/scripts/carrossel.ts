// Carrossel do quadrante do retrato (Sobre mim).
// O tempo de cada foto é a animação da barra ativa (CSS, .car-prog i): quando ela termina, passa para a próxima.
// Pausa no hover, no foco, fora da tela e com a aba escondida. Com movimento reduzido não troca sozinho.
// No toque não há hover: arrastar para os lados troca a foto.

export function iniciaCarrosseis() {
  document.querySelectorAll<HTMLElement>('.sb-car').forEach(monta);
}

function monta(car: HTMLElement) {
  if (car.dataset.pronto) return;
  car.dataset.pronto = '1';
  const itens = [...car.querySelectorAll<HTMLElement>('.car-item')];
  const barras = [...car.querySelectorAll<HTMLElement>('.car-prog span')];
  const num = car.querySelector<HTMLElement>('.car-num b');
  const n = itens.length;
  let atual = 0;
  const pausas = new Set<string>();

  const pausa = (motivo: string, sim: boolean) => {
    if (sim) pausas.add(motivo);
    else pausas.delete(motivo);
    car.classList.toggle('pausa', pausas.size > 0);
  };

  const mostra = (i: number) => {
    atual = (i + n) % n;
    itens.forEach((el, k) => {
      el.style.setProperty('--d', String(k - atual));
      el.toggleAttribute('data-ativo', k === atual);
      if (k === atual) el.removeAttribute('aria-hidden');
      else el.setAttribute('aria-hidden', 'true');
    });
    barras.forEach((b, k) => {
      b.removeAttribute('data-ativo');
      b.toggleAttribute('data-visto', k < atual);
    });
    // Reflow para a animação da barra recomeçar mesmo quando o índice se repete.
    void barras[atual]?.offsetWidth;
    barras[atual]?.setAttribute('data-ativo', '');
    if (num) num.textContent = String(atual + 1);
  };

  barras.forEach((b) => b.addEventListener('animationend', () => mostra(atual + 1)));
  car.querySelector('.car-ant')?.addEventListener('click', () => mostra(atual - 1));
  car.querySelector('.car-prox')?.addEventListener('click', () => mostra(atual + 1));
  car.addEventListener('car:reinicia', () => mostra(atual));

  car.addEventListener('mouseenter', () => pausa('hover', true));
  car.addEventListener('mouseleave', () => pausa('hover', false));
  car.addEventListener('focusin', () => pausa('foco', true));
  car.addEventListener('focusout', () => pausa('foco', false));
  document.addEventListener('visibilitychange', () => pausa('aba', document.hidden));
  new IntersectionObserver(([e]) => pausa('tela', !e.isIntersecting), { threshold: 0.25 }).observe(car);

  let x0: number | null = null;
  car.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') x0 = e.clientX;
  });
  car.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 40) mostra(atual + (dx < 0 ? 1 : -1));
  });
  car.addEventListener('pointercancel', () => (x0 = null));

  mostra(0);
}
