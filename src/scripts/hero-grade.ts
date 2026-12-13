// Comportamento do <lv-hero-grade> (spec 015, ADR 0020).
//
// Camadas: grades infinitas em profundidades crescentes. A camada i tem escala s = 1 / (1 + i · PROFUNDIDADE)
// em relação a um ponto de fuga: espaçamento, ondulação, espessura e opacidade caem com s, então as de trás
// ficam densas e apagadas "em direção ao infinito". O cursor desloca cada camada proporcionalmente a s (paralaxe).
//
// Alinhamento: cada ponto de cada linha guarda um fator k (0 torto, 1 reto). Dentro do raio do cursor, k sobe
// rápido; fora, volta devagar. A ondulação é multiplicada por (1 − k) e por (1 − saída), onde saída é o quanto o
// hero já rolou para fora (o endireitamento da spec 013 continua). A ondulação anda no tempo: as linhas respiram.
//
// Sem ponteiro fino, dois pontos fantasma nascem em interseções aleatórias, alinham a região e somem.
// Pontos azuis: quadrados pequenos nas interseções das duas camadas da frente, mais acesos onde k é alto.
// O loop só roda com o hero visível e a aba ativa. Com reduced motion a ilha não faz nada (a malha estática fica).

type Linha = { vertical: boolean; base: number; semente: number; k: Float32Array };
type Camada = { s: number; fase: number; linhas: Linha[]; verticais: Linha[]; horizontais: Linha[]; passo: number };
type Fonte = { x: number; y: number; forca: number };
type Fantasma = { x: number; y: number; forca: number; fase: 'espera' | 'entra' | 'fica' | 'sai'; resta: number; dur: number };

const PROFUNDIDADE = 0.55;
const RAIO = 190;
const PASSO_PONTO = 34;
const SOBE = 0.14;
const DESCE = 0.03;
const ENTRADA = 1800;

const suave = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
const saidaCubica = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

class LvHeroGrade extends HTMLElement {
  #canvas!: HTMLCanvasElement;
  #ctx!: CanvasRenderingContext2D;
  #secao!: HTMLElement;
  #camadas: Camada[] = [];
  #w = 0;
  #h = 0;
  #dpr = 1;
  #card = false;
  #fino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  #cor = { r: 255, g: 255, b: 255, a: 0.2 };
  #azul = '#0066ff';
  #visivel = false;
  #quadro = 0;
  #ultimo = 0;
  #inicio = 0;
  #cursor = { x: 0, y: 0, dentro: false, forca: 0, nx: 0, ny: 0 };
  #paralaxe = { x: 0, y: 0 };
  #fantasmas: Fantasma[] = [];
  #abort = new AbortController();
  #io?: IntersectionObserver;
  #ro?: ResizeObserver;

  connectedCallback() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = this.querySelector<HTMLCanvasElement>('canvas');
    const ctx = canvas?.getContext('2d');
    // Área que recebe o cursor: data-area (seletor de um ancestral) ou a seção. data-modo="card" (spec 016):
    // grade num card, sem o endireitamento ao rolar e com espaçamento proporcional ao card.
    const area = this.dataset.area;
    this.#secao = (area ? this.closest<HTMLElement>(area) : null) ?? this.closest('section') ?? this;
    this.#card = this.dataset.modo === 'card';
    if (!canvas || !ctx) {
      document.documentElement.classList.remove('js');
      return;
    }
    this.#canvas = canvas;
    this.#ctx = ctx;
    this.#lerCores();
    this.#medir();

    const { signal } = this.#abort;
    if (this.#fino) {
      this.#secao.addEventListener(
        'pointermove',
        (e) => {
          const r = this.getBoundingClientRect();
          this.#cursor.x = e.clientX - r.left;
          this.#cursor.y = e.clientY - r.top;
          this.#cursor.nx = (this.#cursor.x / this.#w) * 2 - 1;
          this.#cursor.ny = (this.#cursor.y / this.#h) * 2 - 1;
          this.#cursor.dentro = true;
        },
        { signal },
      );
      this.#secao.addEventListener('pointerleave', () => (this.#cursor.dentro = false), { signal });
    } else {
      this.#fantasmas = [this.#novoFantasma(500), this.#novoFantasma(2200)];
    }

    this.#ro = new ResizeObserver(() => this.#medir());
    this.#ro.observe(this);
    this.#io = new IntersectionObserver(([entry]) => {
      this.#visivel = entry.isIntersecting;
      this.#agendar();
    });
    this.#io.observe(this);
    document.addEventListener('visibilitychange', () => this.#agendar(), { signal });

    this.#inicio = performance.now();
    this.setAttribute('data-ativa', '');
  }

  disconnectedCallback() {
    this.#abort.abort();
    this.#io?.disconnect();
    this.#ro?.disconnect();
    cancelAnimationFrame(this.#quadro);
  }

  #lerCores() {
    const estilo = getComputedStyle(this);
    const m = estilo.color.match(/[\d.]+/g)?.map(Number);
    if (m && m.length >= 3) this.#cor = { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 };
    const azul = estilo.getPropertyValue('--azul').trim();
    if (azul) this.#azul = azul;
  }

  #medir() {
    const w = this.clientWidth;
    const h = this.clientHeight;
    if (!w || !h) return;
    this.#w = w;
    this.#h = h;
    this.#dpr = Math.min(window.devicePixelRatio || 1, this.#fino ? 2 : 1.5);
    this.#canvas.width = Math.round(w * this.#dpr);
    this.#canvas.height = Math.round(h * this.#dpr);

    const espaco = this.#card ? Math.max(70, w / 4.5) : this.#fino ? Math.max(180, w / 8) : Math.max(120, w / 3.4);
    const quantas = this.#fino ? 6 : 4;
    const fuga = this.#fuga();
    this.#camadas = Array.from({ length: quantas }, (_, i) => {
      const s = 1 / (1 + i * PROFUNDIDADE);
      const passo = espaco * s;
      const fase = ((i * 0.37) % 1) * passo;
      const linhas: Linha[] = [];
      // Folga para a paralaxe e para o recuo de escala da entrada.
      const folga = 80;
      const kx0 = Math.floor((-folga - fuga.x - fase) / passo);
      const kx1 = Math.ceil((w + folga - fuga.x - fase) / passo);
      const ky0 = Math.floor((-folga - fuga.y - fase) / passo);
      const ky1 = Math.ceil((h + folga - fuga.y - fase) / passo);
      const nV = Math.ceil(h / PASSO_PONTO) + 1;
      const nH = Math.ceil(w / PASSO_PONTO) + 1;
      for (let k = kx0; k <= kx1; k++) linhas.push({ vertical: true, base: fuga.x + fase + k * passo, semente: k * 1.37 + i * 7.1, k: new Float32Array(nV + 1) });
      for (let k = ky0; k <= ky1; k++) linhas.push({ vertical: false, base: fuga.y + fase + k * passo, semente: k * 2.11 + i * 3.3, k: new Float32Array(nH + 1) });
      // Separadas uma vez aqui, e não a cada quadro, para o cálculo das interseções.
      return { s, fase, linhas, verticais: linhas.filter((l) => l.vertical), horizontais: linhas.filter((l) => !l.vertical), passo };
    });
    this.#agendar();
  }

  #fuga() {
    return this.#card ? { x: this.#w * 0.5, y: this.#h * 0.35 } : { x: this.#w * 0.62, y: this.#h * 0.45 };
  }

  #novoFantasma(espera: number): Fantasma {
    return { x: 0, y: 0, forca: 0, fase: 'espera', resta: espera, dur: 1000 };
  }

  #fantasmasAndam(dt: number) {
    const frente = this.#camadas[0];
    for (const f of this.#fantasmas) {
      f.resta -= dt;
      if (f.fase === 'espera' && f.resta <= 0) {
        // Nasce numa interseção da camada da frente, longe das bordas.
        const vs = frente.linhas.filter((l) => l.vertical && l.base > 40 && l.base < this.#w - 40);
        const hs = frente.linhas.filter((l) => !l.vertical && l.base > 40 && l.base < this.#h - 40);
        const v = vs[Math.floor(Math.random() * vs.length)];
        const hz = hs[Math.floor(Math.random() * hs.length)];
        f.x = v?.base ?? this.#w / 2;
        f.y = hz?.base ?? this.#h / 2;
        f.fase = 'entra';
        f.dur = 900 + Math.random() * 600;
        f.resta = f.dur;
      } else if (f.fase === 'entra') {
        f.forca = 1 - Math.max(0, f.resta) / f.dur;
        if (f.resta <= 0) Object.assign(f, { fase: 'fica', resta: 900 + Math.random() * 1200, forca: 1 });
      } else if (f.fase === 'fica' && f.resta <= 0) {
        Object.assign(f, { fase: 'sai', resta: f.dur });
      } else if (f.fase === 'sai') {
        f.forca = Math.max(0, f.resta) / f.dur;
        if (f.resta <= 0) Object.assign(f, { fase: 'espera', resta: 400 + Math.random() * 1400, forca: 0 });
      }
    }
  }

  #fontes(): Fonte[] {
    if (!this.#fino) return this.#fantasmas.filter((f) => f.forca > 0).map((f) => ({ x: f.x, y: f.y, forca: suave(f.forca) }));
    return this.#cursor.forca > 0.01 ? [{ x: this.#cursor.x, y: this.#cursor.y, forca: this.#cursor.forca }] : [];
  }

  #agendar() {
    const pode = this.#visivel && !document.hidden;
    if (!pode) {
      cancelAnimationFrame(this.#quadro);
      this.#quadro = 0;
      return;
    }
    if (this.#quadro) return;
    this.#ultimo = performance.now();
    this.#quadro = requestAnimationFrame((t) => this.#desenhar(t));
  }

  #desenhar(agora: number) {
    this.#quadro = 0;
    const dt = Math.min(64, agora - this.#ultimo);
    this.#ultimo = agora;
    const taxa = dt / 16.7;
    const sobe = 1 - (1 - SOBE) ** taxa;
    const desce = 1 - (1 - DESCE) ** taxa;

    // Cursor: força entra e sai com suavidade; a paralaxe segue o cursor (ou deriva devagar no toque).
    const c = this.#cursor;
    c.forca += ((c.dentro ? 1 : 0) - c.forca) * (1 - 0.9 ** taxa);
    const alvoX = this.#fino ? (c.dentro ? c.nx : 0) : Math.sin(agora * 0.00025) * 0.4;
    const alvoY = this.#fino ? (c.dentro ? c.ny : 0) : Math.cos(agora * 0.0002) * 0.4;
    this.#paralaxe.x += (alvoX - this.#paralaxe.x) * (1 - 0.94 ** taxa);
    this.#paralaxe.y += (alvoY - this.#paralaxe.y) * (1 - 0.94 ** taxa);
    if (!this.#fino) this.#fantasmasAndam(dt);

    const fontes = this.#fontes();
    const altura = this.#h || 1;
    const saida = this.#card ? 0 : saidaCubica(window.scrollY / (altura * 0.66));
    const entrada = saidaCubica((agora - this.#inicio) / ENTRADA);
    const recuo = 1 + 0.06 * (1 - entrada);
    const fuga = this.#fuga();
    const t = agora * 0.001;

    const ctx = this.#ctx;
    ctx.setTransform(this.#dpr, 0, 0, this.#dpr, 0, 0);
    ctx.clearRect(0, 0, this.#w, this.#h);
    const { r, g, b, a } = this.#cor;
    ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;

    const total = this.#camadas.length;
    const pontos: { x: number; y: number; k: number; a: number; camada: number }[] = [];

    // Do fundo para a frente: as camadas de trás aparecem primeiro na entrada.
    for (let i = total - 1; i >= 0; i--) {
      const camada = this.#camadas[i];
      const { s } = camada;
      const aparece = suave((entrada * (total + 1) - (total - 1 - i)) / 2);
      if (aparece <= 0) continue;
      const dx = this.#paralaxe.x * 36 * s;
      const dy = this.#paralaxe.y * 22 * s;
      // Spec 016: ondulação maior em repouso, para o alinhamento no cursor aparecer.
      const amp = (this.#card ? 18 : 26) * s * (1 - saida);
      // Spec 016: no desktop as camadas de trás ficam mais visíveis (queda mais lenta).
      ctx.globalAlpha = a * s ** (this.#fino ? 1.4 : 2.2) * aparece;
      ctx.lineWidth = 1.25 * (0.4 + 0.6 * s);
      const pesoFonte = 0.45 + 0.55 * s;

      for (const linha of camada.linhas) {
        const n = linha.k.length - 1;
        ctx.beginPath();
        for (let p = 0; p <= n; p++) {
          const u = p / n;
          // Posição reta (com paralaxe e recuo da entrada em torno do ponto de fuga).
          let bx = linha.vertical ? linha.base + dx : -40 + u * (this.#w + 80);
          let by = linha.vertical ? -40 + u * (this.#h + 80) : linha.base + dy;
          bx = fuga.x + (bx - fuga.x) * recuo;
          by = fuga.y + (by - fuga.y) * recuo;

          let alvo = 0;
          for (const f of fontes) {
            const d = Math.hypot(bx - f.x, by - f.y);
            if (d < RAIO) alvo = Math.max(alvo, f.forca * pesoFonte * suave(1 - d / RAIO));
          }
          const atual = linha.k[p];
          const k = atual + (alvo - atual) * (alvo > atual ? sobe : desce);
          linha.k[p] = k;

          const onda = Math.sin(u * 5.1 + linha.semente * 1.7 + t * 0.55) * 0.7 + Math.sin(u * 12.7 + linha.semente * 0.6 - t * 0.38) * 0.3;
          const o = amp * onda * (1 - k);
          const x = linha.vertical ? bx + o : bx;
          const y = linha.vertical ? by : by + o;
          if (p === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Interseções das duas camadas da frente, guardadas para os pontos azuis.
      if (i <= 1) this.#intersecoes(camada, i, dx, dy, amp, recuo, fuga, t, aparece, pontos);
    }

    // Pontos azuis: sutis em repouso, acesos onde a grade se alinhou.
    ctx.fillStyle = this.#azul;
    for (const ponto of pontos) {
      const brilho = 0.6 + 0.4 * Math.sin(t * 1.2 + ponto.x * 0.013 + ponto.y * 0.021);
      ctx.globalAlpha = Math.min(1, (0.3 * brilho * ponto.a + 0.85 * ponto.k) * (ponto.camada === 0 ? 1 : 0.45));
      const lado = (ponto.camada === 0 ? 2.5 : 1.75) + 2 * ponto.k;
      ctx.fillRect(ponto.x - lado / 2, ponto.y - lado / 2, lado, lado);
    }
    ctx.globalAlpha = 1;

    this.#agendar();
  }

  #intersecoes(
    camada: Camada,
    indice: number,
    dx: number,
    dy: number,
    amp: number,
    recuo: number,
    fuga: { x: number; y: number },
    t: number,
    aparece: number,
    saida: { x: number; y: number; k: number; a: number; camada: number }[],
  ) {
    const { verticais, horizontais } = camada;
    const onda = (u: number, semente: number) => Math.sin(u * 5.1 + semente * 1.7 + t * 0.55) * 0.7 + Math.sin(u * 12.7 + semente * 0.6 - t * 0.38) * 0.3;
    for (const v of verticais) {
      const x0 = fuga.x + (v.base + dx - fuga.x) * recuo;
      if (x0 < -10 || x0 > this.#w + 10) continue;
      for (const hz of horizontais) {
        const y0 = fuga.y + (hz.base + dy - fuga.y) * recuo;
        if (y0 < -10 || y0 > this.#h + 10) continue;
        // Parâmetro de cada linha no ponto de cruzamento, para ler o alinhamento e a ondulação ali.
        const uV = Math.min(1, Math.max(0, (y0 + 40) / (this.#h + 80)));
        const uH = Math.min(1, Math.max(0, (x0 + 40) / (this.#w + 80)));
        const kV = v.k[Math.round(uV * (v.k.length - 1))];
        const kH = hz.k[Math.round(uH * (hz.k.length - 1))];
        const x = x0 + amp * onda(uV, v.semente) * (1 - kV);
        const y = y0 + amp * onda(uH, hz.semente) * (1 - kH);
        saida.push({ x, y, k: Math.min(kV, kH) * aparece, a: aparece, camada: indice });
      }
    }
  }
}

if (!customElements.get('lv-hero-grade')) customElements.define('lv-hero-grade', LvHeroGrade);

export { LvHeroGrade };
