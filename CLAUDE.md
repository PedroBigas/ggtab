# GGTab

> O placar de tudo o que você jogou.

Um "Letterboxd para games": o usuário registra o que joga, dá nota, escreve review e tem um perfil público. É um projeto pessoal e de portfólio, feito por uma pessoa. A prioridade é estar no ar e bem acabado, não ter muitas funções.

Contexto que vale para toda sessão:

@docs/decisoes.md
@docs/progresso.md

Também em `docs/`: `schema.prisma` (modelo completo de todas as etapas; na etapa 1, criar só as tabelas dela) e `marca/` (logos).

## Stack

- Monorepo com pnpm e Turborepo, tudo em TypeScript
- `apps/web`: Next.js, com SSR nas páginas públicas de jogo e perfil
- `apps/api`: NestJS em REST, documentado com Swagger
- `packages/shared`: tipos e schemas Zod usados pelos dois
- PostgreSQL com Prisma 6
- Redis e BullMQ: só a partir da etapa 2

## Estrutura da API

Monólito modular. `main.ts` sobe a API HTTP e `worker.ts` processa as filas (etapa 2), com o mesmo código.

- `auth`: login (email e senha, Google, Steam) e sessão
- `users`: conta e perfil público
- `catalog`: jogos e integração com o IGDB
- `library`: status, notas, reviews e jogadas
- `sync`: filas, provedores e conquistas (etapa 2)
- `stats`: resumo mensal e retrospectiva (etapas 3 e 4)

## Regras de negócio que não podem quebrar

1. Criar ou alterar uma `Playthrough` atualiza o `status` do `LibraryEntry` na mesma transação.
2. Marcar um jogo como zerado sem jogada existente cria a jogada 1 com datas vazias.
3. "Quero jogar" (`WANT_TO_PLAY`) não cria jogada.
4. Dar nota na jogada mais recente atualiza também a nota atual do `LibraryEntry`.
5. A média de um jogo usa só `LibraryEntry.rating`: um voto por usuário.
6. Só pode existir uma jogada `PLAYING` por jogo e usuário.
7. O sync nunca altera um `LibraryEntry` existente e pode rodar várias vezes sem duplicar nada.
8. `username` e `email` são salvos sempre em minúsculas. `email` pode ser nulo (login pela Steam).
9. Nunca juntar contas automaticamente pelo email.
10. Nunca pedir ao usuário token de sessão (NPSSO) ou senha da PSN.

As regras 1 a 7 e a 9 precisam de teste automatizado.

## Como trabalhar

- Uma tarefa pequena por vez, dentro da etapa atual do `progresso.md`. Não adiantar etapas.
- Antes de mudança de arquitetura ou de schema, explicar a proposta e esperar aprovação.
- Explicar o porquê das escolhas importantes: o autor precisa saber defendê-las em entrevista.
- Abstração só onde existe troca real, como nos provedores do sync. Sem CQRS, GraphQL, microsserviços ou Clean Architecture completa.
- Segredos ficam no `.env`, fora do Git. Manter um `.env.example` atualizado.
- Interface e documentação em português do Brasil. Código e nomes em inglês.
- Ao terminar uma tarefa, atualizar `docs/progresso.md`. Decisão nova vai para `docs/decisoes.md`.

## Comandos

Basta ter o pnpm: o `pnpm install` baixa o Node 24 só para este projeto (`devEngines` no `package.json`; ao trocar a versão, atualizar também o `.nvmrc`). Rodar na raiz, sempre pelo pnpm:

- `pnpm install`: instala tudo
- `pnpm dev`: sobe o web (http://localhost:3000) e a API (http://localhost:3001, Swagger em `/docs`)
- `pnpm test`: testes dos três pacotes (exige `pnpm db:up`; usa o banco separado `ggtab_test`)
- `pnpm lint`: ESLint e checagem do Prettier
- `pnpm typecheck`: checagem de tipos
- `pnpm build`: build de produção
- `pnpm format`: formata o código
- `pnpm db:up`: sobe o Postgres local e espera ficar pronto (exige o Docker aberto)
- `pnpm db:down`: para o Postgres e mantém os dados
- `pnpm db:migrate`: aplica as migrations no banco local; depois de mudar o `schema.prisma`, cria uma nova com `pnpm db:migrate --name <nome>`

Para um pacote só: `pnpm turbo run test --filter=@ggtab/api` (ou `@ggtab/web`, `@ggtab/shared`).

Variáveis de ambiente: cada app tem o seu `.env.example`; copiar para `.env` na mesma pasta. A API só sobe com o `apps/api/.env` criado e o banco ligado.

No primeiro uso: `pnpm install`, copiar os `.env`, `pnpm db:up`, `pnpm db:migrate` e `pnpm dev`.
