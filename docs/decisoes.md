# Decisões

Registro do que foi decidido e por quê. Decisão nova entra no fim da seção; se uma mudar, atualizar o texto e dizer o motivo.

## Produto

- **Nome: GGTab.** "GG" fecha a partida e "TAB" é a tecla que mostra o placar em muitos jogos online. O domínio já é do autor. "Zerei" foi descartado porque já existe o zerei.gg.
- **Objetivo: portfólio e projeto pessoal.** O Backloggd já cobre a ideia básica, então o projeto não tenta competir com ele. O diferencial está na parte técnica: sync, diário e retrospectiva.
- **Fora do escopo: feed, seguidores e comentários.** Dão trabalho e ficam vazios sem usuários.
- **Conta demo com dados preenchidos.** Quem avalia portfólio dificilmente cria conta.

## Arquitetura

- **Monólito modular, não microsserviços.** Um desenvolvedor e um domínio pequeno não justificam a complexidade.
- **Worker em processo separado, com o mesmo código da API.** O sync é lento e não pode travar as requisições.
- **Catálogo copiado para o nosso banco.** Um jogo buscado no IGDB fica salvo, por causa do limite de 4 requisições por segundo. O uso gratuito é para projeto não comercial; monetizar exigiria parceria com o IGDB.
- **Interface comum de provedor.** Cada plataforma implementa a mesma interface, e o resto do sistema não sabe qual está em uso:

```ts
interface GameProvider {
  readonly platform: Platform;
  fetchLibrary(accountId: string): Promise<ExternalGame[]>;
}
```

- **Deploy:** web na Vercel; API, worker, Postgres e Redis numa VPS com Docker Compose. A VPS exige cuidar de HTTPS, firewall e backup do Postgres.
- **Login: email e senha, Google e Steam.** Os três levam à mesma conta (`AuthIdentity`). A Steam não informa email, então `email` é opcional. Não deixar remover a última forma de login. A mensagem de erro do login não revela se o email existe.
- **Nunca juntar contas pelo email.** Na etapa 1 o email não é verificado, então alguém poderia se cadastrar com o email de outra pessoa e ficar com acesso à conta quando ela entrasse pelo Google. Vincular Google ou Steam só com o usuário já logado. Se o email do Google já estiver em uso, avisar e pedir para entrar com a senha e vincular.
- **Sem recuperação de senha por email na etapa 1**, porque poucas pessoas vão usar. O autor redefine por um comando no servidor, que gera uma senha temporária e encerra as sessões do usuário. Quem vinculou Google ou Steam entra por lá. Rever antes de divulgar o site.
- **O mínimo de segurança não muda:** senha com hash Argon2id, limite de tentativas no login e HTTPS.
- **Versões da base (dezembro de 2026).** Node 24 LTS e pnpm 11, por serem mais maduros que o 26 e o 12. TypeScript 6 porque o `typescript-eslint` ainda não aceita o 7. ESLint 9 porque os plugins usados pelo Next, entre eles o de acessibilidade, ainda não declaram suporte ao 10; o 9 já não recebe suporte, então trocar assim que os plugins acompanharem.
- **O pnpm baixa o Node do projeto.** Assim a versão é a mesma em qualquer máquina, sem trocar o Node global nem afetar outros projetos. Vale para comandos rodados pelo pnpm; `node` direto no terminal usa o global.
- **ESM em todo o monorepo e Vitest nos três pacotes.** O NestJS 12 já é ESM, e assim há um só build do `shared` e uma só ferramenta de teste.
- **Schemas Zod direto no NestJS, sem `nestjs-zod`.** A versão 12 já aceita esses schemas na validação e no Swagger.
- **`shared` é compilado antes dos apps.** A API roda em Node puro no servidor e precisa de JavaScript, não de TypeScript.
- **Um `.env.example` por app.** O Next só lê o `.env` da própria pasta, e cada app vai para um servidor diferente.
- **CI no GitHub Actions, em um job só.** Roda lint, tipos, testes e build no Ubuntu a cada push na `develop` ou na `main` e em pull requests. Vários jobs repetiriam a instalação. O Postgres sobe pelo mesmo `compose.yaml` do desenvolvimento, e as versões do pnpm e do Node vêm do `package.json`, para não duplicar nada.
- **Actions fixadas pelo commit, e não pela tag**, porque uma tag pode ser trocada por outra pessoa. O CI só tem permissão de leitura e não usa segredos.

## Plataformas

Ordem: Steam, depois Xbox, depois PSN.

- **Steam:** API pública e login oficial para sites.
- **Xbox:** via OpenXBL (xbl.io), serviço de terceiros. Conferir o limite do plano grátis e se há tempo de jogo antes de prometer na interface.
- **PSN:** só experimental. Depende da `psn-api`, não oficial, que pode quebrar e traz risco de ban. Usar uma conta PSN só do projeto e consultar perfis pelo nome do usuário.

## Conquistas e troféus

- **São os das plataformas, importados pelo sync**, começando pela Steam. O usuário não marca à mão.
- `Achievement` é a conquista do jogo, igual para todos; `UnlockedAchievement` é a de cada usuário.
- **Buscar só de jogos com tempo de jogo.** A Steam exige uma chamada por jogo, então o resto seria desperdício. Fica em um job separado da importação da biblioteca.
- Perfil privado na Steam não devolve os dados: avisar o usuário em vez de mostrar zero.

## Banco de dados

- **O que o usuário diz fica separado do que a plataforma diz.** `LibraryEntry` e `Playthrough` são do usuário; `OwnedGame` é do sync.
- **Rejogadas desde o início.** `LibraryEntry` é uma linha por jogo, com o estado atual. `Playthrough` é uma linha por vez jogada, com status, nota, review e datas próprias.
- **Nota em dois lugares, de propósito.** A da jogada é histórica; a do `LibraryEntry` é a atual e a única que conta na média.
- **Correspondência de jogos compartilhada.** `ExternalGame` liga o ID da plataforma ao catálogo uma vez para todos. A correção manual vale só para quem corrigiu (`OwnedGame.gameOverrideId`).
- **Snapshot de horas.** A Steam informa o total acumulado e o das últimas duas semanas, não o histórico por ano. `PlaytimeSnapshot` guarda o total por data, e só quando ele muda. A retrospectiva conta a partir do primeiro sync.
- **Nota de 1 a 10**, exibida como estrelas (cada ponto é meia estrela).

O Prisma não expressa estas regras no schema, então elas entram à mão na migration:

```sql
ALTER TABLE "LibraryEntry"
ADD CONSTRAINT entry_rating_range
CHECK (rating BETWEEN 1 AND 10);

ALTER TABLE "Playthrough"
ADD CONSTRAINT playthrough_rating_range
CHECK (rating BETWEEN 1 AND 10);

CREATE UNIQUE INDEX one_active_playthrough
ON "Playthrough" ("libraryEntryId")
WHERE status = 'PLAYING';
```

- **Postgres 18, não 19.** O 19 saiu em novembro de 2026; o 18 já tem um ano de correções e suporte até 2030. Testado com o Prisma 6.19.
- **Imagem Debian, não Alpine**, porque o Alpine tem suporte limitado a idiomas na ordenação de texto, e as listas de jogos têm acento.
- **`compose.yaml` é só para desenvolvimento.** A senha fica nele porque o banco só aceita conexões da própria máquina e não tem dados reais. A VPS terá o próprio arquivo, com senha no `.env`.
- **Gerador `prisma-client`, com o driver `pg`.** Gera TypeScript em ESM dentro do projeto, sem um binário diferente para Windows e Linux, e facilita ir para o Prisma 7. O código gerado fica fora do Git. O `docs/schema.prisma` é a referência das tabelas; a configuração do gerador que vale é a de `apps/api/prisma/schema.prisma`.
- **Testes de regra rodam em um Postgres de verdade**, no banco `ggtab_test`. Um banco simulado não testaria os índices e limites, que são quem garante as regras.
- **A API não sobe sem o banco.** O erro aparece na subida, e não na primeira requisição.

## Resumo mensal e retrospectiva

- **Resumo por mês, no estilo do que o Spotify faz com música**: jogos zerados, horas, estilos mais jogados, melhor nota e troféus do mês. Os meses formam uma linha do tempo no perfil.
- A retrospectiva do ano é a soma dos meses, não uma função separada.
- **Calculado a partir dos dados existentes**, sem tabela nova: `Playthrough`, `PlaytimeSnapshot`, `UnlockedAchievement` e `Genre`. Guardar o resultado só se ficar lento.
- Horas e estilos por hora dependem do sync e só valem a partir do primeiro. Sem Steam, o resumo usa jogos zerados e o diário.
- O mês segue o fuso de Brasília.

## Interface

- **Registrar jogo em dois passos:** buscar e depois preencher. Só o status é obrigatório; nota, review e datas são opcionais.
- **O formulário muda com o status.** Quero jogar não pede nota, review nem datas. Jogando não pede data de fim. Zerei e Larguei mostram tudo.
- **A busca mostra o que já está na biblioteca.** Jogo novo: "Registrar". Já zerado ou largado: "Joguei de novo". Em andamento: "Atualizar".
- **Primeiro acesso com Steam ou Google** pede o nome de usuário antes de entrar. O email fica nulo para quem entra com a Steam.
- **Botões da Steam e do Google** devem seguir as regras de marca de cada um. Os do canvas são só marcadores.
- **Página inicial sem feed.** Deslogado: apresentação curta, placar de exemplo e botão "Ver perfil demo". Logado: jogos em andamento, placar do mês até agora, últimos registros e, com o sync, aviso de jogos importados para classificar.
- **Na etapa 1, o placar mostra só jogos zerados e notas.** Horas e troféus entram com a Steam. Não exibir zeros no lugar deles.
- **No celular, barra inferior** com Início, Buscar, Registrar, Placar e Perfil.
- **Placar com mais de 10 jogos** mostra os 10 primeiros e um "Ver todos".
- **Jogos importados ficam na aba "Importados"**, visível só para o dono e fora da biblioteca, até ele escolher um status. Também dá para ignorar um jogo (`OwnedGame.isIgnored`), que some da aba e não volta no próximo sync.

- Na primeira vez, o usuário vê só status, nota e review. O botão "Joguei de novo" aparece depois que ele zera ou larga o jogo.
- Jogos do sync que não casarem com o catálogo vão para uma tela de correção manual.

## Identidade visual

Telas de referência: canvas "Identidade visual do GGTab" no Claude, página "GGTab". A versão âmbar foi descartada porque laranja sobre preto, com a palavra numa caixa, lembrava demais a marca de um site adulto.

- **Arquivos do logo:** `docs/marca/`, em SVG. Limão para fundo escuro, noite para fundo claro ou colorido.
- **Conceito:** a aba (tab). O logo é uma aba, e a mesma forma guarda números, listas e meses.
- **Forma da aba:** etiqueta no canto superior esquerdo e bloco com esse canto reto; os outros três são arredondados (20 px).
- **Fontes (Google Fonts):** Unbounded para títulos e números (700 e 800, espaço entre letras em -4%); Figtree para textos e botões (400, 500 e 700, de 16 a 18 px). A Unbounded é larga: conferir títulos longos no celular.
- **Fundo escuro no dia a dia.** As cores fortes aparecem em blocos de placar, status e ações, para não brigar com as capas. A imagem para compartilhar é a exceção: cor cheia.
- **Texto sobre limão, rosa, lilás e branco é sempre na cor Noite.**
- **Status:** Zerado em limão, Jogando em rosa, Quero jogar em lilás, Largado só com contorno. O texto sempre acompanha a cor.
- **Acessibilidade:** contraste mínimo de 4,5:1 e navegação completa pela tecla TAB.

```css
:root {
  --noite: #1D1138;      /* fundo */
  --superficie: #2B1C52; /* blocos calmos */
  --linha: #46336F;
  --branco: #FFFFFF;     /* texto */
  --apoio: #BDB0E0;      /* texto secundário */
  --limao: #D5F53E;      /* ação, zerado, notas */
  --rosa: #FF86C2;       /* jogando, troféus */
  --lilas: #CBB9FF;      /* horas, quero jogar */
}
```

## Em aberto

- Nada no momento
