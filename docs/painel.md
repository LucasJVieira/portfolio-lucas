# Painel de conteúdo (Keystatic)

O painel fica em `/keystatic`. Ele edita os arquivos de `src/content/` e as imagens de `src/assets/`.

- **No computador** (`npm run dev`, depois http://localhost:4321/keystatic): salva direto nos arquivos. Depois é só commitar.
- **No ar** (https://portfolio-lucas-psi.vercel.app/keystatic): entra com a conta do GitHub. Cada "Save" vira um commit no `main` e a Vercel publica sozinha em cerca de 1 minuto.

## O que dá para mudar

| No painel | O que muda no site |
| --- | --- |
| Cases | Cliente, ano, título do card, etiqueta, capa, logo do cliente (SVG, aparece em branco sobre a capa) e a página do case inteira (introdução, ficha, escopo e seções). |
| Cases > Formato da página | **Sistema** (claro, peças, regras e handoff; ex.: Sebrae), **Narrativa** (claro, capa panorâmica e índice lateral com as seções que têm rótulo; ex.: Revidia), **Galeria** (escuro, capa primeiro, feature por feature; ex.: K2L) ou **Flash** (case curto: título, um parágrafo, ficha e a capa inteira, sem seções; é o formato dos cases de Mais trabalhos). |
| Cases > Site no ar | Opcional. Endereço do site publicado; aparece na ficha do case como link. |
| Cases > Seções da página | Blocos em qualquer ordem e em qualquer formato: Texto, Imagem (com legenda), Galeria, Feature (texto ao lado da imagem), Decisões (1 a 3 cards), Número em destaque (card escuro) e IA neste projeto (bloco azul). |
| Cases > Página do case publicada | Ligado: o card vira link e a página `/cases/<endereço>` é gerada. Desligado: o card aparece sem link. |
| Home > Projetos > Cases na home | Ordem dos cases (arraste). Case fora da lista não aparece. Case sem capa também não. |
| Home > Mais trabalhos | Título, texto e a lista dos cases curtos (formato Flash), numa faixa horizontal logo abaixo de Projetos. Lista vazia esconde a seção. |
| Home | Textos do topo, marcas, Por que me escolher (razões e os dois públicos), Como trabalho (3 hábitos e o bloco azul de IA), Depoimentos, Trajetória e Contato. |
| Home > Depoimentos | Até 150 caracteres por depoimento (o painel bloqueia acima disso). Use as palavras da pessoa: corte, não reescreva. No nome, só nome e sobrenome. A seção troca sozinha, com barra de progresso, e pausa com o mouse em cima. Sem depoimentos, a seção some. |
| Sobre mim e links | Retrato (também usado no menu), texto, linha "fora do trabalho", fotos pessoais, base, idiomas, e-mail, LinkedIn e PDF do currículo. |

Campo vazio não aparece no site. Os logos das marcas continuam no código (`src/assets/logos`).

## Ligar o login no site no ar (uma vez só)

O painel no ar precisa de um GitHub App que deixe o Keystatic commitar no repositório.

1. Abra https://github.com/settings/apps/new e preencha:
   - **GitHub App name**: `portfolio-lucas-keystatic` (precisa ser único no GitHub; se já existir, mude o final).
   - **Homepage URL**: `https://portfolio-lucas-psi.vercel.app`
   - **Callback URL**: `https://portfolio-lucas-psi.vercel.app/api/keystatic/github/oauth/callback`
     (com domínio próprio, adicione outra Callback URL com o domínio novo).
   - Deixe marcado **Expire user authorization tokens**.
   - **Webhook**: desmarque **Active**.
   - **Repository permissions**: Contents = *Read and write*, Metadata = *Read-only*, Pull requests = *Read and write*.
   - **Where can this GitHub App be installed?**: *Only on this account*.
2. Clique em **Create GitHub App**. Na página do app:
   - Anote o **Client ID**.
   - Clique em **Generate a new client secret** e copie o segredo (ele só aparece uma vez).
   - No menu **Install App**, instale no repositório `portfolio-lucas` (*Only select repositories*).
3. Na Vercel, projeto `portfolio-lucas` > Settings > Environment Variables, crie (Production e Preview):
   - `KEYSTATIC_GITHUB_CLIENT_ID` = o Client ID
   - `KEYSTATIC_GITHUB_CLIENT_SECRET` = o client secret
   - `KEYSTATIC_SECRET` = um texto aleatório longo (ex.: rode `openssl rand -hex 32` ou use um gerador de senha com 64 caracteres)
   - `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` = o final do endereço do app (em `github.com/apps/<slug>`)
4. Em Deployments, faça **Redeploy** do último deploy (as variáveis só entram num build novo).
5. Abra `/keystatic` no site, clique em **Log in with GitHub** e autorize.

Alternativa automática: no computador, rode `PUBLIC_KEYSTATIC_STORAGE=github npm run dev`, abra `/keystatic` e use o botão de criar o GitHub App. Ele grava as variáveis no `.env` (que não vai para o Git); depois copie para a Vercel e adicione a Callback URL do site no app.

## Imagens

- Capas e pranchas: WebP ou JPG em 16:9, de preferência 2400 x 1350, exportadas do Figma.
- O painel guarda cada imagem em `src/assets/cases/<case>/` e o Astro gera as versões otimizadas no build.
- Sempre preencha a descrição da imagem (acessibilidade).
