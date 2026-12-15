// Depois do build: criptografa a página dos cases marcados como "Case protegido por senha" no painel.
// O HTML original sai de .vercel/output/static e entra no lugar uma página-casca com o conteúdo cifrado
// (AES-GCM, chave derivada da senha por PBKDF2). Sem a senha o texto do case não existe no ar.
// A senha vem da variável de ambiente CASE_SENHA (Vercel > Settings > Environment Variables).
// Sem ela, a página fica trancada para todos (chave descartada), nunca aberta.
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';

const SAIDA = '.vercel/output/static';
const ITERACOES = 600_000;
const senha = process.env.CASE_SENHA || '';
const b64 = (u8) => Buffer.from(u8).toString('base64');

const slugs = readdirSync('src/content/cases')
  .filter((f) => f.endsWith('.json') && JSON.parse(readFileSync(`src/content/cases/${f}`, 'utf8')).protegida)
  .map((f) => f.replace('.json', ''));

if (!slugs.length) process.exit(0);
if (!senha) console.warn('[proteger-cases] CASE_SENHA vazia: os cases protegidos ficam trancados para todos. Defina a variável na Vercel.');

async function chaveDe(texto, sal) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(texto), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: sal, iterations: ITERACOES, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
}

// Página-casca: só o necessário para destravar. Sem chave guardada, volta para a home, que abre o pedido de senha.
const casca = (slug, lingua, cifra) => `<!doctype html>
<html lang="${lingua === 'en' ? 'en' : 'pt-BR'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="color-scheme" content="only light">
<meta name="theme-color" content="#0e0e0e">
<title>${lingua === 'en' ? 'Protected case study' : 'Case protegido'} · Lucas Vieira</title>
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<style>html{background:#0e0e0e}</style>
</head>
<body>
<noscript><p style="font:16px system-ui;color:#fff;padding:24px">${lingua === 'en' ? 'This case study needs JavaScript and a password.' : 'Este case precisa de JavaScript e de uma senha.'}</p></noscript>
<script type="application/json" id="lv-cifra">${JSON.stringify(cifra)}</script>
<script>
(async () => {
  const volta = () => location.replace('${lingua === 'en' ? '/en/' : '/'}?acesso=${slug}');
  // Limpa chaves guardadas por versões anteriores: a senha não fica mais salva no aparelho.
  try { Object.keys(localStorage).filter((k) => k.startsWith('lv:')).forEach((k) => localStorage.removeItem(k)); } catch {}
  // A chave chega só em memória, pelo window.name, entregue pelo modal de senha logo antes de navegar. Lida uma vez e apagada.
  const entregue = window.name;
  window.name = '';
  try {
    const d = JSON.parse(document.getElementById('lv-cifra').textContent);
    const a = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
    if (!entregue.startsWith('lvk:')) return volta();
    const [sal, bruta] = entregue.slice(4).split('.');
    if (sal !== d.s) return volta();
    const chave = await crypto.subtle.importKey('raw', a(bruta), 'AES-GCM', false, ['decrypt']);
    const html = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: a(d.i) }, chave, a(d.c)));
    // Voltar pelo histórico não pode reabrir o case salvo na memória do navegador: recarrega e pede a senha de novo.
    const guarda = '<script>addEventListener("pageshow",function(e){if(e.persisted)location.reload()})<\\/script>';
    document.open(); document.write(html.replace(/<head[^>]*>/, (m) => m + guarda)); document.close();
  } catch { volta(); }
})();
</script>
</body>
</html>
`;

for (const slug of slugs) {
  // Mesmo sal nas duas línguas: uma senha digitada vale para o case em português e em inglês.
  const sal = crypto.getRandomValues(new Uint8Array(16));
  const chave = await chaveDe(senha || b64(crypto.getRandomValues(new Uint8Array(32))), sal);
  for (const [lingua, pasta] of [['pt', `${SAIDA}/cases/${slug}`], ['en', `${SAIDA}/en/cases/${slug}`]]) {
    const arquivo = `${pasta}/index.html`;
    if (!existsSync(arquivo)) continue;
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const cifrado = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, chave, readFileSync(arquivo));
    writeFileSync(arquivo, casca(slug, lingua, { s: b64(sal), i: b64(iv), c: b64(new Uint8Array(cifrado)), n: ITERACOES }));
    console.log(`[proteger-cases] ${arquivo} cifrado`);
  }
}
