// Motion do site inteiro (tokens em src/styles/motion.css).
// 1. Scroll suave com Lenis, só com ponteiro fino (no toque a rolagem nativa já é suave), como no site da Panduca.
// 2. Entradas: títulos e blocos de cada seção sobem e aparecem uma vez, ao entrar na tela.
// 3. Projetos empilhando em baralho: calcula --p (o quanto cada card já foi coberto).
// 4. Menu em pílula: aparece depois de 24 px, some ao descer e volta ao subir.
// 5. Grade viva do hero (a ilha só carrega se houver hero).
// Com movimento reduzido: sem Lenis, sem entradas, sem empilhar com escala.
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const h = document.documentElement;
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;

// 1. Scroll suave
// Fica em window.__lenis para quem precisa rolar por código (ex.: voltar ao topo dos cases).
if (fino && !reduz) (window as unknown as { __lenis?: Lenis }).__lenis = new Lenis({ autoRaf: true, anchors: { offset: -16 }, lerp: 0.1, stopInertiaOnNavigate: true });

// 2. Entradas
if (!reduz && 'IntersectionObserver' in window) {
  const alvos: HTMLElement[] = [];
  document.querySelectorAll<HTMLElement>('main .sec > .wrap, main .sec .wrap').forEach((wrap) => {
    if (wrap.closest('#topo')) return;
    // Filhos diretos do bloco principal de cada seção; a lista de projetos entra card a card.
    [...wrap.children].forEach((el, i) => {
      const filho = el as HTMLElement;
      if (filho.classList.contains('pilha')) return;
      // Bloco que já marca as próprias entradas (data-entra no próprio elemento ou nos filhos): vale a marcação dele.
      if (filho.closest('[data-entra]') || filho.querySelector('[data-entra]')) return;
      filho.dataset.entra = '';
      filho.style.setProperty('--ordem', String(Math.min(i, 3)));
      alvos.push(filho);
    });
  });
  // Elementos marcados à mão com data-entra (blocos de Por que me chamar, blocos da página de case).
  document.querySelectorAll<HTMLElement>('[data-entra]').forEach((el) => {
    if (alvos.includes(el)) return;
    const irmaos = el.parentElement ? [...el.parentElement.children].filter((x) => x.hasAttribute('data-entra')) : [el];
    el.style.setProperty('--ordem', String(Math.min(irmaos.indexOf(el), 3)));
    alvos.push(el);
  });
  document.querySelectorAll<HTMLElement>('.hgrid > *, .lgrid > *').forEach((el, i, todos) => {
    el.dataset.entra = '';
    el.style.setProperty('--ordem', String(i % (todos.length > 4 ? 4 : todos.length)));
    alvos.push(el);
  });
  // Primeiro todas as medidas, depois todas as marcações: assim o navegador calcula o layout uma vez só.
  const altura = innerHeight;
  const naTela = alvos.filter((el) => {
    const r = el.getBoundingClientRect();
    return r.top < altura && r.bottom > 0;
  });
  for (const el of naTela) el.classList.add('entrou', 'sem-entrada');
  h.classList.add('entradas');
  const io = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('entrou');
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  for (const el of alvos) if (!el.classList.contains('entrou')) io.observe(el);
}

// 3 e 4. Tudo que depende da posição do scroll, num só quadro por rolagem.
const cards = [...document.querySelectorAll<HTMLElement>('.pilha > .pj')];
const pill = document.querySelector<HTMLElement>('.pillw');
let yAnterior = scrollY;
let quadro = 0;
const limita = (v: number) => Math.min(1, Math.max(0, v));

function medir() {
  quadro = 0;
  const y = scrollY;

  if (!reduz && cards.length) {
    const rects = cards.map((c) => c.getBoundingClientRect());
    cards.forEach((card, i) => {
      const prox = rects[i + 1];
      if (!prox) return card.style.setProperty('--p', '0');
      // Coberto na medida em que o próximo sobe do fundo do card atual até o topo dele.
      const p = limita((rects[i].bottom - prox.top) / rects[i].height);
      card.style.setProperty('--p', p.toFixed(3));
    });
  }

  if (pill) {
    pill.classList.toggle('on', y > 24);
    const desce = y > yAnterior + 2 && y > 240;
    const sobe = y < yAnterior - 2;
    if (desce) pill.classList.add('desce');
    else if (sobe) pill.classList.remove('desce');
  }
  yAnterior = y;
}
addEventListener('scroll', () => { if (!quadro) quadro = requestAnimationFrame(medir); }, { passive: true });
addEventListener('resize', () => { if (!quadro) quadro = requestAnimationFrame(medir); });
medir();

// 5. Grade do hero
if (document.querySelector('lv-hero-grade')) import('./hero-grade');

// Laboratório do menu no celular (?lab): a pílula flutuante, b barra encostada, c sempre à mão.
if (pill && new URLSearchParams(location.search).has('lab')) {
  const caixa = document.createElement('div');
  caixa.className = 'barra-lab';
  caixa.innerHTML = '<span>Menu</span>' + ['a', 'b', 'c'].map((v) => `<button type="button" data-v="${v}">${v.toUpperCase()}</button>`).join('');
  const usar = (v: string) => {
    pill.dataset.barra = v;
    caixa.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
    localStorage.setItem('lv-lab-barra', v);
  };
  caixa.addEventListener('click', (e) => { const b = (e.target as Element).closest('button'); if (b) usar(b.dataset.v!); });
  document.body.append(caixa);
  usar(localStorage.getItem('lv-lab-barra') || 'a');
}
