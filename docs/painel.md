# Painel de conteúdo (Keystatic)

O painel fica em `/keystatic`. Ele edita os arquivos de `src/content/` e as imagens de `src/assets/`.

- **No computador** (`npm run dev`, depois http://localhost:4321/keystatic): salva direto nos arquivos. Depois é só commitar.
- **No ar** (https://portfolio-lucas-psi.vercel.app/keystatic): entra com a conta do GitHub. Cada "Save" vira um commit no `main` e a Vercel publica sozinha em cerca de 1 minuto.

## O que dá para mudar

| No painel | O que muda no site |
| --- | --- |
| Cases | Cliente, ano, título do card, etiqueta, capa, logo do cliente (SVG, aparece em branco sobre a capa) e a página do case inteira (introdução, ficha, escopo e seções). |
| Cases > Formato da página | **Sistema** (claro, peças, regras e handoff; ex.: Sebrae), **Narrativa** (claro, capa panorâmica e índice lateral com as seções que têm rótulo; ex.: Revidia) ou **Galeria** (escuro, capa primeiro, feature por feature; ex.: K2L). |
| Cases > Site no ar | Opcional. Endereço do site publicado; aparece na ficha do case como link. |
| Cases > Seções da página | Blocos em qualquer ordem e em qualquer formato: Texto, Imagem (com legenda), Galeria, Feature (texto ao lado da imagem), Decisões (1 a 3 cards), Número em destaque (card escuro) e IA neste projeto (bloco azul). |
| Cases > Página do case publicada | Ligado: o card vira link e a página `/cases/<endereço>` é gerada. Desligado: o card aparece sem link. |
| Home > Projetos > Cases na home | Ordem dos cases (arraste). Case fora da lista não aparece. Case sem capa também não. |
| Home | Textos do topo, marcas, Por que me chamar (título e texto), Como trabalho (3 hábitos e o bloco azul de IA), Depoimentos, Trajetória e Contato. |
| Home > Depoimentos | Até 150 caracteres por depoimento (o painel bloqueia acima disso). Use as palavras da pessoa: corte, não reescreva. No nome, só nome e sobrenome. A seção troca sozinha, com barra de progresso, e pausa com o mouse em cima. Sem depoimentos, a seção some. |
| Sobre mim e links | Retrato (também usado no menu), texto, linha "fora do trabalho", fotos pessoais, base, idiomas, e-mail, LinkedIn e PDF do currículo. |

Campo vazio não aparece no site. Os logos das marcas continuam no código (`src/assets/logos`).

## Inglês (grupo "English" no painel)

O site em inglês fica em `/en/` (português continua em `/`). No painel, **Home (EN)**, **Sobre mim (EN)** e **Cases (EN)** têm só os campos de texto; imagens, ordem, links, formato e "publicada" vêm sempre do português.

- **Listas casam pela posição.** Seções do case, depoimentos, hábitos e paradas da trajetória: o 3º item em inglês traduz o 3º item em português. Mudou a ordem ou incluiu um item no português? Faça o mesmo no (EN).
- **Campo vazio no (EN)** mostra o texto em português naquele ponto. Use só enquanto traduz.
- **Case novo em inglês:** em Cases (EN), crie com o MESMO endereço do case em português (ex.: `sebrae`). Só com o card preenchido, o case aparece na home em inglês sem link. Com o "Título da página" preenchido e o case publicado em português, a página `/en/cases/<endereço>` é gerada.
- Case sem versão em inglês não aparece na home em inglês.
- **Currículo em inglês:** Sobre mim (EN) > Currículo em PDF, em inglês. Vazio: usa o PDF em português.
- Textos fixos do site (menu, botões, rótulos como "Ver case") ficam em `src/i18n/ui.ts`, nas duas línguas.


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

## Case com senha

- No case, ligue **Case protegido por senha** (hoje só o Sebrae). O card ganha um cadeado e o clique abre o pedido de senha, com o botão de pedir acesso pelo WhatsApp (número e mensagem: o do bloco Contato da Home).
- A senha é a variável **`CASE_SENHA`** na Vercel (Settings > Environment Variables, Production). Para trocar: mude o valor e faça **Redeploy**. Quem já tinha a senha antiga precisa da nova.
- Como funciona: no build, `scripts/proteger-cases.mjs` cifra a página do case (AES-GCM, chave derivada da senha). Sem a senha, o texto do case não está no ar; o navegador só decifra com a senha certa e não guarda nada: ao sair e voltar, pede de novo.
- Sem `CASE_SENHA` definida, o case fica trancado para todos (nunca aberto). Para testar local: `CASE_SENHA=minha-senha npm run build`.
- As imagens do case continuam em endereços públicos, mas com nome em hash que só aparece dentro da página cifrada. Não use este recurso para sigilo contratual forte.
