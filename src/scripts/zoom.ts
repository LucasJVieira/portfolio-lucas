// Ampliar imagem ao toque ou clique: abre a prancha em tela cheia num <dialog>, com rolagem para explorar.
const dlg = document.createElement('dialog');
dlg.className = 'zoomd';
const en = document.documentElement.lang.startsWith('en');
dlg.setAttribute('aria-label', en ? 'Enlarged image' : 'Imagem ampliada');
dlg.innerHTML = '<div class="zin"><img alt="" /></div><button class="zx" type="button" aria-label="' + (en ? 'Close' : 'Fechar') + '">×</button>';
document.body.append(dlg);
const img = dlg.querySelector('img')!;
dlg.querySelector('.zx')!.addEventListener('click', () => dlg.close());
dlg.addEventListener('click', (e) => { if (e.target === dlg || (e.target as Element).classList.contains('zin')) dlg.close(); });
for (const el of document.querySelectorAll<HTMLImageElement>('img.zoom')) {
  const abrir = () => {
    img.src = el.dataset.full || el.currentSrc || el.src;
    img.alt = el.alt;
    dlg.showModal();
  };
  el.tabIndex = 0;
  el.setAttribute('role', 'button');
  el.setAttribute('aria-label', `Ampliar: ${el.alt}`);
  el.addEventListener('click', abrir);
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); } });
}
