// Comportamento do <lv-hero-grade> (spec 015, ADR 0020).
//
// Camadas: grades infinitas em profundidades crescentes. A camada i tem escala s = 1 / (1 + i · PROFUNDIDADE)
// em relação a um ponto de fuga: espaçamento, ondulação, espessura e opacidade caem com s, então as de trás
// ficam densas e apagadas "em direção ao infinito". O cursor desloca cada camada proporcionalmente a s (paralaxe).
//
// Alinhamento: cada ponto de cada linha guarda um fator k (0 torto, 1 reto). Dentro do raio do cursor, k sobe
// rápido; fora, segura um tempo e depois volta devagar. O desvio (ondulação + inclinação da linha) é multiplicado por (1 − k) e por
// (1 − saída), onde saída é o quanto o hero já rolou para fora. A ondulação anda no tempo: as linhas respiram.
//
// A história: o sistema chega fragmentado (linhas tortas e inclinadas, camadas desencontradas) e o cursor, que é
// o Lucas entrando, padroniza: em volta dele abre uma clareira de linhas retas, com contorno nítido (o miolo do
// raio fica todo reto e a borda é curta), e os pontos azuis das interseções acendem.
//
// Sem ponteiro fino, a ordem passeia sozinha pela seção e o dedo também organiza onde toca. No toque o desenho
// cai para 30 quadros por segundo. O loop só roda com a seção visível e a aba ativa.
// Movimento reduzido: um quadro parado, já com a clareira organizada no ponto de fuga, que não responde a nada.

type Linha = { vertical: boolean; base: number; semente: number; incl: number; k: Float32Array; segura: Float32Array };
type Camada = { s: number; fase: number; linhas: Linha[]; verticais: Linha[]; horizontais: Linha[]; passo: number };
type Fonte = { x: number; y: number; forca: number };
type Ponto = { x: number; y: number; k: number; a: number; camada: number };

const PROFUNDIDADE = 0.55;
const PASSO_PONTO = 34;
const SOBE = 0.2;
// A ordem persiste: o trecho organizado segura SEGURA ms depois que o cursor passa e só então se desfaz devagar,
// então dá para varrer a seção e organizar tudo antes de o caos voltar.
const DESCE = 0.007;
const SEGURA = 1600;
const ENTRADA = 1800;
// Desordem em repouso: ondulação como fração do espaçamento (com teto em px) e inclinação de cada linha.
const ONDA = 0.25;
const ONDA_MAX = 46;
const ONDA_MAX_CARD = 30;
const INCLINACAO = 0.07;
// Clareira em volta do cursor.
const RAIO = 300;
const RAIO_CARD = 230;
const MIOLO = 2.4;

const suave = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
const saidaCubica = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
const acaso = (semente: number) => {
  const v = Math.sin(semente * 12.9898) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
};

class LvHeroGrade extends HTMLElement {
  #canvas!: HTMLCanvasElement;
  #ctx!: CanvasRenderingContext2D;
  #secao!: HTMLElement;
  #camadas: Camada[] = [];
  #parada = false;
  #reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  #abort = new AbortController();
  #io?: IntersectionObserver;
  #ro?: ResizeObserver;

  connectedCallback() {
    // Movimento reduzido: um quadro parado, sem ouvir cursor nem rolagem.
    this.#parada = this.#reduzido;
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
    this.#ro = new ResizeObserver(() => this.#medir());
    this.#ro.observe(this);

    if (this.#parada) {
      this.setAttribute('data-ativa', '');
      this.setAttribute('data-parada', '');
      return;
    }

    const aponta = (e: PointerEvent) => {
      const r = this.getBoundingClientRect();
      const c = this.#cursor;
      c.x = e.clientX - r.left;
      c.y = e.clientY - r.top;
      c.nx = (c.x / this.#w) * 2 - 1;
      c.ny = (c.y / this.#h) * 2 - 1;
      c.dentro = true;
    };
    const solta = () => (this.#cursor.dentro = false);
    if (this.#fino) {
      this.#secao.addEventListener('pointermove', aponta, { signal });
      this.#secao.addEventListener('pointerleave', solta, { signal });
    } else {
      // No toque, o dedo organiza onde encosta. Rolar a página cancela o toque.
      this.#secao.addEventListener('pointerdown', aponta, { signal, passive: true });
      this.#secao.addEventListener('pointermove', aponta, { signal, passive: true });
      for (const tipo of ['pointerup', 'pointercancel', 'pointerleave'] as const) this.#secao.addEventListener(tipo, solta, { signal, passive: true });
    }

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

    const espaco = this.#espaco();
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
      const nova = (vertical: boolean, k: number): Linha => {
        const origem = vertical ? fuga.x : fuga.y;
        const base = origem + fase + k * passo;
        const semente = vertical ? k * 1.37 + i * 7.1 : k * 2.11 + i * 3.3;
        const n = (vertical ? nV : nH) + 1;
        return { vertical, base, semente, incl: acaso(semente), k: new Float32Array(n), segura: new Float32Array(n) };
      };
      for (let k = kx0; k <= kx1; k++) linhas.push(nova(true, k));
      for (let k = ky0; k <= ky1; k++) linhas.push(nova(false, k));
      // Separadas uma vez aqui, e não a cada quadro, para o cálculo das interseções.
      return { s, fase, linhas, verticais: linhas.filter((l) => l.vertical), horizontais: linhas.filter((l) => !l.vertical), passo };
    });
    if (this.#parada) this.#desenhar(0);
    else this.#agendar();
  }

  #espaco() {
    const w = this.#w;
    // No card a malha é mais fechada: com poucas interseções a ordem não aparece.
    if (this.#card) return Math.max(70, w / 7.5);
    return this.#fino ? Math.max(180, w / 8) : Math.max(120, w / 3.4);
  }

  #fuga() {
    return this.#card ? { x: this.#w * 0.5, y: this.#h * 0.35 } : { x: this.#w * 0.62, y: this.#h * 0.45 };
  }

  #raio() {
    return Math.min(this.#card ? RAIO_CARD : RAIO, Math.max(150, this.#w * 0.42));
  }

  #fontes(agora: number, entrada: number): Fonte[] {
    if (this.#parada) {
      const fuga = this.#fuga();
      return [{ x: fuga.x, y: fuga.y, forca: 1 }];
    }
    const c = this.#cursor;
    const cursor: Fonte[] = c.forca > 0.01 ? [{ x: c.x, y: c.y, forca: c.forca }] : [];
    if (this.#fino) return cursor;
    // Toque: a ordem passeia sozinha pela seção, e o dedo soma onde encosta.
    const t = agora * 0.001;
    const passeio = { x: this.#w * (0.5 + 0.34 * Math.sin(t * 0.23)), y: this.#h * (0.5 + 0.3 * Math.sin(t * 0.31 + 1.3)), forca: suave((entrada - 0.6) / 0.4) };
    return [passeio, ...cursor];
  }

  #agendar() {
    const pode = this.#visivel && !document.hidden && !this.#parada;
    if (!pode) {
      cancelAnimationFrame(this.#quadro);
      this.#quadro = 0;
      return;
    }
    if (this.#quadro) return;
    if (!this.#ultimo) this.#ultimo = performance.now();
    this.#quadro = requestAnimationFrame((t) => this.#desenhar(t));
  }

  #desenhar(agora: number) {
    this.#quadro = 0;
    // No toque, 30 quadros por segundo: metade do custo de CPU.
    if (!this.#fino && !this.#parada && agora - this.#ultimo < 30) {
      this.#agendar();
      return;
    }
    // Depois de uma pausa (seção fora da tela), o primeiro quadro não conta o tempo parado.
    const dt = Math.min(64, Math.max(0, agora - this.#ultimo));
    this.#ultimo = agora;
    const taxa = dt / 16.7;
    const sobe = this.#parada ? 1 : 1 - (1 - SOBE) ** taxa;
    const desce = 1 - (1 - DESCE) ** taxa;

    // Cursor: força entra e sai com suavidade; a paralaxe segue o cursor (ou deriva devagar no toque).
    const c = this.#cursor;
    c.forca += ((c.dentro ? 1 : 0) - c.forca) * (1 - 0.9 ** taxa);
    const alvoX = this.#fino ? (c.dentro ? c.nx : 0) : Math.sin(agora * 0.00025) * 0.4;
    const alvoY = this.#fino ? (c.dentro ? c.ny : 0) : Math.cos(agora * 0.0002) * 0.4;
    this.#paralaxe.x += (alvoX - this.#paralaxe.x) * (1 - 0.94 ** taxa);
    this.#paralaxe.y += (alvoY - this.#paralaxe.y) * (1 - 0.94 ** taxa);

    const altura = this.#h || 1;
    const saida = this.#card ? 0 : saidaCubica(window.scrollY / (altura * 0.66));
    const entrada = this.#parada ? 1 : saidaCubica((agora - this.#inicio) / ENTRADA);
    const recuo = 1 + 0.06 * (1 - entrada);
    const fuga = this.#fuga();
    const t = agora * 0.001;
    const fontes = this.#fontes(agora, entrada);
    const raio = this.#raio();
    const espaco = this.#espaco();
    const ampBase = Math.min(espaco * ONDA, this.#card ? ONDA_MAX_CARD : ONDA_MAX);

    const ctx = this.#ctx;
    ctx.setTransform(this.#dpr, 0, 0, this.#dpr, 0, 0);
    ctx.clearRect(0, 0, this.#w, this.#h);
    const { r, g, b, a } = this.#cor;
    ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;

    const total = this.#camadas.length;
    const pontos: Ponto[] = [];

    // Do fundo para a frente: as camadas de trás aparecem primeiro na entrada.
    for (let i = total - 1; i >= 0; i--) {
      const camada = this.#camadas[i];
      const { s } = camada;
      const aparece = suave((entrada * (total + 1) - (total - 1 - i)) / 2);
      if (aparece <= 0) continue;
      const dx = this.#paralaxe.x * 36 * s;
      const dy = this.#paralaxe.y * 22 * s;
      // Spec 016: ondulação maior em repouso, para o alinhamento no cursor aparecer.
      const amp = ampBase * s * (1 - saida);
      const incl = INCLINACAO * s * (1 - saida);
      // Spec 016: no desktop as camadas de trás ficam mais visíveis (queda mais lenta).
      ctx.globalAlpha = a * s ** (this.#fino ? 1.4 : 2.2) * aparece;
      ctx.lineWidth = 1.25 * (0.4 + 0.6 * s);
      for (const linha of camada.linhas) {
        const n = linha.k.length - 1;
        const comprimento = (linha.vertical ? this.#h : this.#w) + 80;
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
            // O miolo do raio fica todo reto e a borda é curta: a clareira tem contorno.
            if (d < raio) alvo = Math.max(alvo, f.forca * suave((1 - d / raio) * MIOLO));
          }
          const atual = linha.k[p];
          if (alvo > 0.5) linha.segura[p] = SEGURA;
          else if (linha.segura[p] > 0) linha.segura[p] -= dt;
          const k = alvo > atual ? atual + (alvo - atual) * sobe : linha.segura[p] > 0 ? atual : atual - atual * desce;
          linha.k[p] = k;

          const o = (amp * (Math.sin(u * 5.1 + linha.semente * 1.7 + t * 0.55) * 0.7 + Math.sin(u * 12.7 + linha.semente * 0.6 - t * 0.38) * 0.3) + incl * linha.incl * (u - 0.5) * comprimento) * (1 - k);
          const x = linha.vertical ? bx + o : bx;
          const y = linha.vertical ? by : by + o;
          if (p === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Interseções das duas camadas da frente, guardadas para os pontos azuis.
      if (i <= 1) this.#intersecoes(camada, i, dx, dy, amp, incl, recuo, fuga, t, aparece, pontos);
    }

    // Pontos azuis: sutis em repouso, acesos onde a grade se alinhou.
    ctx.fillStyle = this.#azul;
    for (const ponto of pontos) {
      const brilho = 0.6 + 0.4 * Math.sin(t * 1.2 + ponto.x * 0.013 + ponto.y * 0.021);
      // Ativos cintilam: a opacidade pulsa, cada ponto no seu ritmo.
      const fase = Math.sin(ponto.x * 12.9898 + ponto.y * 78.233) * 43758.5453;
      const cintila = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (2.2 + (fase - Math.floor(fase)) * 1.6) + fase));
      ctx.globalAlpha = Math.min(1, (0.3 * brilho * ponto.a + 0.85 * ponto.k * (this.#parada ? 1 : cintila)) * (ponto.camada === 0 ? 1 : 0.45));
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
    incl: number,
    recuo: number,
    fuga: { x: number; y: number },
    t: number,
    aparece: number,
    saida: Ponto[],
  ) {
    const { verticais, horizontais } = camada;
    const onda = (u: number, semente: number) => Math.sin(u * 5.1 + semente * 1.7 + t * 0.55) * 0.7 + Math.sin(u * 12.7 + semente * 0.6 - t * 0.38) * 0.3;
    const compV = this.#h + 80;
    const compH = this.#w + 80;
    for (const v of verticais) {
      const x0 = fuga.x + (v.base + dx - fuga.x) * recuo;
      if (x0 < -10 || x0 > this.#w + 10) continue;
      for (const hz of horizontais) {
        const y0 = fuga.y + (hz.base + dy - fuga.y) * recuo;
        if (y0 < -10 || y0 > this.#h + 10) continue;
        // Parâmetro de cada linha no ponto de cruzamento, para ler o alinhamento e a ondulação ali.
        const uV = Math.min(1, Math.max(0, (y0 + 40) / compV));
        const uH = Math.min(1, Math.max(0, (x0 + 40) / compH));
        const kV = v.k[Math.round(uV * (v.k.length - 1))];
        const kH = hz.k[Math.round(uH * (hz.k.length - 1))];
        const x = x0 + (amp * onda(uV, v.semente) + incl * v.incl * (uV - 0.5) * compV) * (1 - kV);
        const y = y0 + (amp * onda(uH, hz.semente) + incl * hz.incl * (uH - 0.5) * compH) * (1 - kH);
        saida.push({ x, y, k: Math.min(kV, kH) * aparece, a: aparece, camada: indice });
      }
    }
  }
}

if (!customElements.get('lv-hero-grade')) customElements.define('lv-hero-grade', LvHeroGrade);

export { LvHeroGrade };
