export {};
// Case com senha: abre o pedido de senha no lugar do case, confere a senha no próprio navegador
// (o case está cifrado no site, ver scripts/proteger-cases.mjs) e, se estiver certa, guarda a chave e abre o case.
type Caso = { slug: string; cliente: string; href: string; zap: string };

const dlg = document.querySelector<HTMLDialogElement>('#acesso');
if (dlg) iniciar(dlg);

function iniciar(dlg: HTMLDialogElement) {
  const casos: Caso[] = JSON.parse(dlg.dataset.casos || '[]');
  const form = dlg.querySelector<HTMLFormElement>('form')!;
  const box = form.classList.contains('ac-box') ? form : dlg.querySelector<HTMLElement>('.ac-box')!;
  const campo = dlg.querySelector<HTMLInputElement>('#acesso-senha')!;
  const estado = dlg.querySelector<HTMLElement>('#acesso-estado')!;
  const botao = dlg.querySelector<HTMLButtonElement>('[data-enviar]')!;
  const botaoTexto = dlg.querySelector<HTMLElement>('[data-enviar-texto]')!;
  const olho = dlg.querySelector<HTMLButtonElement>('[data-olho]')!;
  const pedir = dlg.querySelector<HTMLAnchorElement>('[data-pedir]');
  const nome = dlg.querySelector<HTMLElement>('[data-cliente]')!;
  let atual: Caso = casos[0];

  const mostra = (tipo: '' | 'erro' | 'falha' | 'ok' | 'carregando', msg = '') => {
    box.classList.remove('erro', 'falha', 'ok', 'carregando');
    // Reinicia a animação de erro quando a senha errada se repete.
    void box.offsetWidth;
    if (tipo) box.classList.add(tipo);
    estado.textContent = msg;
    campo.setAttribute('aria-invalid', String(tipo === 'erro'));
    botao.disabled = tipo === 'carregando' || tipo === 'ok';
    botaoTexto.textContent = tipo === 'carregando' ? dlg.querySelector<HTMLElement>('#acesso-estado')!.dataset.carregando! : botaoTexto.dataset.padrao!;
  };

  function abrir(caso: Caso) {
    atual = caso;
    nome.textContent = caso.cliente;
    if (pedir) pedir.href = caso.zap;
    campo.value = '';
    campo.type = 'password';
    olho.setAttribute('aria-pressed', 'false');
    olho.setAttribute('aria-label', olho.dataset.mostrar!);
    mostra('');
    if (!dlg.open) dlg.showModal();
    campo.focus();
  }

  const fechar = () => dlg.open && dlg.close();
  dlg.querySelector('[data-fechar]')!.addEventListener('click', fechar);
  // Clique no fundo escuro fecha.
  dlg.addEventListener('click', (e) => { if (e.target === dlg) fechar(); });
  campo.addEventListener('input', () => { if (box.classList.contains('erro') || box.classList.contains('falha')) mostra(''); });
  olho.addEventListener('click', () => {
    const ver = campo.type === 'password';
    campo.type = ver ? 'text' : 'password';
    olho.setAttribute('aria-pressed', String(ver));
    olho.setAttribute('aria-label', ver ? olho.dataset.ocultar! : olho.dataset.mostrar!);
    campo.focus();
  });

  const caminhoDe = (a: HTMLAnchorElement) => new URL(a.href, location.href).pathname.replace(/\/$/, '');
  const porCaminho = (p: string) => casos.find((c) => c.href.replace(/\/$/, '') === p);

  // Link para um case protegido: sem chave guardada, abre o pedido de senha em vez de navegar.
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (!a || a.origin !== location.origin) return;
    const caso = porCaminho(caminhoDe(a));
    if (!caso || localStorage.getItem(`lv:${caso.slug}`)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    abrir(caso);
  }, true);

  // Endereço com ?acesso=<case> (quem chegou direto no link do case): abre o pedido e limpa o endereço.
  const pedido = new URLSearchParams(location.search).get('acesso');
  const doPedido = casos.find((c) => c.slug === pedido);
  if (doPedido) {
    history.replaceState(null, '', location.pathname + location.hash);
    abrir(doPedido);
  }

  const ab64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const senha = campo.value;
    if (!senha) { mostra('erro', estado.dataset.erro!); campo.focus(); return; }
    mostra('carregando', estado.dataset.carregando!);
    try {
      // A casca do case guarda o texto cifrado; a senha só serve se abrir esse texto.
      const r = await fetch(atual.href, { cache: 'no-store' });
      const html = await r.text();
      const m = html.match(/<script type="application\/json" id="lv-cifra">([\s\S]*?)<\/script>/);
      if (!r.ok || !m) throw new Error('casca');
      const d = JSON.parse(m[1]) as { s: string; i: string; c: string; n: number };
      const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']);
      const chave = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: ab64(d.s), iterations: d.n, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
      try {
        await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ab64(d.i) }, chave, ab64(d.c));
      } catch {
        mostra('erro', estado.dataset.erro!);
        campo.select();
        return;
      }
      const bruta = new Uint8Array(await crypto.subtle.exportKey('raw', chave));
      localStorage.setItem(`lv:${atual.slug}`, `${d.s}.${b64(bruta)}`);
      mostra('ok', estado.dataset.ok!);
      setTimeout(() => { location.href = atual.href; }, 700);
    } catch {
      mostra('falha', estado.dataset.falha!);
    }
  });
}
