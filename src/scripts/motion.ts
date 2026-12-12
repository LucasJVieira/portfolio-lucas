// Motion do site inteiro (tokens em src/styles/motion.css).
// 1. Scroll suave com Lenis, só com ponteiro fino (no toque a rolagem nativa já é suave), como no site da Panduca.
// 2. Entradas: títulos e blocos de cada seção sobem e aparecem uma vez, ao entrar na tela.
// 3. Projetos empilhando: calcula --p (o quanto o card já foi coberto) e --e (o quanto já entrou).
// 4. Menu em pílula nas três versões do laboratório.
// 5. Grade viva do hero (a ilha só carrega se houver hero).
// Com movimento reduzido: sem Lenis, sem entradas, sem empilhar com escala.
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const h = document.documentElement;
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;

// 1. Scroll suave
if (fino && !reduz) new Lenis({ autoRaf: true, anchors: { offset: -16 }, lerp: 0.1, stopInertiaOnNavigate: true });

// 2. Entradas
if (!reduz && 'IntersectionObserver' in window) {
  const alvos: HTMLElement[] = [];
  document.querySelectorAll<HTMLElement>('main .sec > .wrap, main .sec .wrap').forEach((wrap) => {
    if (wrap.closest('#topo')) return;
    // Filhos diretos do bloco principal de cada seção; a lista de projetos entra card a card.
    [...wrap.children].forEach((el, i) => {
      const filho = el as HTMLElement;
      if (filho.classList.contains('pilha')) return;
      if (filho.closest('[data-entra]')) return;
      filho.dataset.entra = '';
      filho.style.setProperty('--ordem', String(Math.min(i, 3)));
      alvos.push(filho);
    });
  });
  document.querySelectorAll<HTMLElement>('.hgrid > *, .lgrid > *').forEach((el, i, todos) => {
    el.dataset.entra = '';
    el.style.setProperty('--ordem', String(i % (todos.length > 4 ? 4 : todos.length)));
    alvos.push(el);
  });
  const altura = innerHeight;
  for (const el of alvos) {
    const r = el.getBoundingClientRect();
    if (r.top < altura && r.bottom > 0) el.classList.add('entrou', 'sem-entrada');
  }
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
  const vh = innerHeight;
  const versao = h.dataset.pilha;

  if (!reduz && cards.length) {
    const rects = cards.map((c) => c.getBoundingClientRect());
    cards.forEach((card, i) => {
      if (versao === 'c') {
        // Entra enquanto o topo vai de 100% a 55% da tela.
        card.style.setProperty('--e', limita((vh - rects[i].top) / (vh * 0.45)).toFixed(3));
        card.style.removeProperty('--p');
        return;
      }
      card.style.removeProperty('--e');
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
    const m = limita((y - 24) / 96);
    pill.style.setProperty('--m', m.toFixed(3));
    pill.style.setProperty('--m-eventos', m > 0.5 ? 'auto' : 'none');
  }
  yAnterior = y;
}
addEventListener('scroll', () => { if (!quadro) quadro = requestAnimationFrame(medir); }, { passive: true });
addEventListener('resize', () => { if (!quadro) quadro = requestAnimationFrame(medir); });
medir();

// Laboratório (?lab): troca de versão sem recarregar.
if ('lab' in h.dataset) {
  const painel = document.createElement('div');
  painel.className = 'lab';
  painel.setAttribute('role', 'group');
  painel.setAttribute('aria-label', 'Versões de motion');
  const grupos: [string, string, string[]][] = [['pilha', 'Projetos', ['a', 'b', 'c']], ['menu', 'Menu', ['1', '2', '3']]];
  painel.innerHTML = grupos
    .map(([chave, rotulo, opcoes]) => `<div><span>${rotulo}</span>${opcoes.map((o) => `<button type="button" data-k="${chave}" data-v="${o}">${o.toUpperCase()}</button>`).join('')}</div>`)
    .join('');
  const marcar = () => painel.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.setAttribute('aria-pressed', String(h.dataset[b.dataset.k!] === b.dataset.v)));
  painel.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button');
    if (!b) return;
    h.dataset[b.dataset.k!] = b.dataset.v!;
    try { localStorage.setItem(`lv-${b.dataset.k}`, b.dataset.v!); } catch {}
    marcar();
    medir();
  });
  marcar();
  document.body.append(painel);
}

// 5. Grade do hero
if (document.querySelector('lv-hero-grade')) import('./hero-grade');
