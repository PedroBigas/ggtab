# Progresso

**Etapa atual:** 1
**Próxima tarefa:** cadastro e login com email e senha

## Feito

- [x] Escopo, arquitetura e modelagem do banco (`schema.prisma`)
- [x] Nome, identidade visual e telas de referência (computador e celular)

## Etapa 1: MVP no ar

- [x] Monorepo com `web`, `api` e `shared`, mais lint e testes configurados
- [x] Postgres local com Docker Compose
- [x] Primeira migration: só `User`, `Game`, `Genre`, `AuthIdentity`, `LibraryEntry` e `Playthrough`, com o SQL extra do `decisoes.md`
- [x] CI rodando lint e testes
- [ ] Cadastro e login com email e senha
- [ ] Login com Google e Steam
- [ ] Primeiro acesso: escolher o nome de usuário
- [ ] Comando para o autor redefinir a senha de um usuário
- [ ] Busca de jogos no IGDB, com cópia no banco
- [ ] Status, nota e review, com as regras de jogada testadas
- [ ] Rejogadas ("Joguei de novo")
- [ ] Perfil público e página do jogo
- [ ] Página inicial, deslogada e logada
- [ ] Conta demo com dados
- [ ] Deploy: web na Vercel, API e Postgres na VPS com HTTPS e backup
- [ ] README com as decisões e link do projeto

## Etapa 2: sync com a Steam

- [ ] Redis, BullMQ e worker
- [ ] Vincular conta Steam (automático para quem entrou com ela)
- [ ] Importar biblioteca e casar com o catálogo
- [ ] Aba "Importados", com opção de ignorar jogo
- [ ] Tela de correção manual
- [ ] Atualização periódica e snapshots de horas
- [ ] Conquistas: importar e mostrar no jogo e no perfil

## Etapa 3: diário e resumo mensal

- [ ] Registro por sessão de jogo
- [ ] Resumo do mês
- [ ] Linha do tempo dos meses no perfil

## Etapa 4: compartilhamento

- [ ] Imagem do mês para compartilhar
- [ ] Retrospectiva do ano

## Antes de divulgar para mais gente

- [ ] Verificação de email
- [ ] "Esqueci a senha" (exige um serviço de envio de email)

## Depois, se fizer sentido

- [ ] Xbox
- [ ] PSN experimental
- [ ] Conquistas do próprio site (ex.: "zerou 10 jogos")
