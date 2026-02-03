# Nottion — Tarefas e Roadmap

Este documento lista as tarefas, prioridades e passos recomendados para desenvolver a ferramenta de governança (MVP inspirado no Notion). Atualize conforme progresso.

## To‑Do (status atual)

- [x] Criar plano e estrutura inicial
- [ ] Analisar licenças do AppFlowy e Affine
- [ ] Definir arquitetura e stack (proposta: React+Node+Postgres)
- [x] Criar scaffold do projeto (frontend/backend)
- [ ] Implementar adaptadores de integração (AppFlowy/Affine)
- [ ] Adicionar documentação e roadmap
- [ ] Configurar CI/CD e testes
- [x] Implementar modelo de dados (Prisma + SQLite)
- [x] Instalar dependências, gerar Prisma client, aplicar migrações e iniciar servidores
- [x] Implementar autenticação (JWT/bcrypt) e CRUD UI básico
- [x] Gerar documento de tarefas (este arquivo)

- [x] Expandir CRUD de `Task` (editar/excluir)
- [x] Proteger listagem de tasks por usuário
- [x] Implementar `Project` e `Sprint` (endpoints + UI)
- [x] Associar tasks a `Project`/`Sprint` e filtrar UI
- [x] Mostrar filtro atual e permitir selecionar sprint ao criar/editar task

> Observação: marquei os itens concluídos com `x`. Atualize esta lista quando houver progresso.

### Exemplo rápido de uso

1. Logue (ou registre) na aplicação pela UI (Login / Register).
2. Crie um novo projeto em "Projects" → preencha `Project name` e `Description` → `Create Project`.
3. Clique em `Open` no projeto criado e adicione uma sprint (campo `Sprint name` → `Add Sprint`).
4. Ao abrir o projeto, o cabeçalho mostrará o `Filtro` com o `Project` selecionado; selecione uma `Sprint` na lista (clicando no nome da sprint) para filtrar as tasks.
5. No painel "Tasks", preencha o título da task; escolha a `Sprint` no seletor (ou deixe em branco) e clique `Add` — a task será criada vinculada à sprint selecionada.

Exemplo via HTTP (curl) — criar task vinculada a sprint (substitua TOKEN e SPRINT_ID):

```bash
curl -X POST http://localhost:4000/api/tasks \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Nova task via curl","sprintId":"SPRINT_ID"}'
```

**Visão Geral (MVP)**

- Interface de tabelas (rows) minimal — criar/ler/atualizar/excluir (CRUD).
- Gestão de demandas/sprints: tarefas com status, assignee, sprint.
- Autenticação básica (email+senha com JWT).
- Backend REST com persistência (Prisma + SQLite para dev; migrar para Postgres/Supabase para produção).

**Prioridades**

- Alta: Modelo de dados, autenticação, CRUD de tarefas, UI de tabela básica.
- Média: Filtros, search, sprints UI, import/export CSV.
- Baixa: Integrações AppFlowy/Affine, desktop packaging, colaboração em tempo real.

---

## 1. Setup inicial (feito)

- Scaffold monorepo: `frontend/` (React+Vite+TS) e `backend/` (Node+Express+TS).
- Arquivos criados importantes:
  - [README.md](README.md)
  - [frontend/src/App.tsx](frontend/src/App.tsx)
  - [backend/src/index.ts](backend/src/index.ts)
  - [backend/prisma/schema.prisma](backend/prisma/schema.prisma)

Comandos úteis:

```powershell
# instalar dependências (raiz) e em workspaces
npm install
cd backend
npm install
cd ../frontend
npm install
```

---

## 2. Banco e modelo de dados (feito: Prisma + SQLite)

- Modelo inicial (`prisma/schema.prisma`) com: `User`, `Project`, `Sprint`, `Task`, `Table`, `Row`.
- Observação: no dev usamos SQLite (camada zero-custo). Para produção use Postgres/Supabase.

Comandos Prisma:

```powershell
cd backend
npx prisma generate
npx prisma migrate dev --name init
```

---

## 3. Backend — Endpoints e Auth (feito)

- Endpoints principais:
  - `POST /api/auth/register` — registra e retorna JWT
  - `POST /api/auth/login` — autentica e retorna JWT
  - `GET /api/me` — retorna o usuário logado
  - `GET /api/tasks` — lista tarefas
  - `POST /api/tasks` — cria task (protegido por JWT)

- Arquivo chave: `backend/src/index.ts`.

Segurança básica:

- JWT com `jsonwebtoken` (variável `JWT_SECRET`), senhas com `bcryptjs`.
- Em produção: usar `process.env.JWT_SECRET` seguro; habilitar HTTPS.

---

## 4. Frontend — UI e integração (feito)

- Login, Registro e lista/criação de tasks implementados em `frontend/src/App.tsx`.
- Wrapper de requisições: `frontend/src/api.ts` (inclui token do `localStorage`).

Rodar frontend (dev):

```powershell
cd frontend
npm run dev
# por padrão roda em http://localhost:5174
```

---

## 5. Próximas tarefas imediatas (curto prazo)

1. Expandir CRUD de `Task`:
   - Editar (PUT/PATCH) e deletar tasks no backend + endpoints.
   - UI: botões editar/excluir na lista e formulário de edição.
2. Proteger listagem de tasks para exibir apenas do projeto/usuário (autorização).
3. Implementar modelos e endpoints para `Project` e `Sprint` e relacionar tasks.
4. Converter campos `metadata`, `table.schema` e `row.data` para JSON serializado (já usa string no SQLite; migrar para Json em Postgres).

---

## 6. Tarefas médias (médio prazo)

- Implementar UI de tabela/rows (grid editável):
  - Tela com criação de `Table`, definição de `schema` (colunas), e CRUD de `Row`.
  - Export/Import CSV para tabelas.
- Filtros e pesquisa full-text (usar Postgres + pg_trgm ou Elastic for scale).
- Implementar uploads/anexos (S3/Cloud Storage).

---

## 7. Integrações e deploy (médio/baixo)

- Integrar com AppFlowy/Affine — antes, confirmar licenças (AppFlowy = AGPLv3):
  - AGPL exige liberar código do servidor se fornecer o serviço modificado como software hospedado; considerar integrar via APIs/embeds ou usar componentes permissivos.
- Hospedagem recomendada para protótipo:
  - Supabase (Postgres gerenciado, plano grátis)
  - Vercel/Netlify (frontend)
  - Render/Railway (backend) — checar limites do plano grátis

---

## 8. CI/CD, testes e qualidade

- Adicionar CI (GitHub Actions) com:
  - Lint, build, test steps
  - Migração Prisma check (`npx prisma migrate deploy` para produção)
- Testes: unit tests backend (Jest), componentes frontend (Vitest/React Testing Library).

---

## 9. Segurança e operacional

- Usar variáveis de ambiente para segredos (`JWT_SECRET`, DB URL).
- Configurar backups e monitoramento antes de migrar para produção.

---

## 10. Roadmap estendido (opcional)

- Colaboração em tempo real (WebSocket/CRDT) — avaliar AppFlowy/Realtime libs.
- Permissões granulares (roles, policies) para governança.
- Módulos de relatórios e métricas de sprint (burn-down, throughput).

---

## 11. Como contribuir / próximos passos para você

- Escolha uma tarefa do bloco "Próximas tarefas imediatas" e abra uma branch com seu nome.
- Faça PRs pequenos com descrições claras e testes quando aplicável.

---

Arquivo criado automaticamente pelo assistente. Edite este documento conforme o projeto evolui.

---

## Pull Request — feature/projects-sprints (rascunho de título e descrição)

**Título sugerido**

- feat(projects/sprints): Projects & Sprints CRUD, task filtering and sprint selector

**Descrição sugerida**
Este PR adiciona suporte básico a projetos e sprints, expande o modelo de tarefas para permitir vinculação a sprints e implementa UI e endpoints para criar/listar/editar/deletar projetos e sprints. Também melhora a experiência de criação/edição de tasks ao permitir selecionar uma sprint vinculada e adiciona filtragem de tasks por projeto/sprint.

Principais mudanças:

- Backend:
  - Novos endpoints CRUD para `Project` e `Sprint` (owner-only):
    - `GET/POST /api/projects`, `GET/PATCH/DELETE /api/projects/:id`
    - `GET/POST /api/projects/:projectId/sprints`, `PATCH/DELETE /api/sprints/:id`
  - `GET /api/tasks` agora aceita `?projectId=` e `?sprintId=` e aplica filtros combinados.
  - `POST /api/tasks` e `PATCH /api/tasks/:id` aceitam `sprintId`.
  - Migrações Prisma aplicadas (SQLite `dev.db` incluído para desenvolvimento).

- Frontend:
  - `ProjectsView` (criar/listar projetos, abrir projeto e adicionar sprints).
  - `TasksView` atualizado: seleção de projeto/sprint, seletor de sprint ao criar/editar tasks, edição/exclusão inline de tasks.
  - `api.ts` wrapper usado para incluir token JWT nas requisições.

Impacto / notas de deploy:

- Adicionada dependência `bcryptjs` e `jsonwebtoken` no backend.
- Variáveis de ambiente importantes: `JWT_SECRET` (definir em produção).
- Em produção, migrar de SQLite para Postgres/Supabase e atualizar o datasource no `schema.prisma`.

Como testar localmente:

1. Instalar dependências na raiz e em `backend`/`frontend`:

```powershell
npm install
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
cd ../frontend
npm install
npm run dev
```

2. Rodar backend: `cd backend && npm run dev` (http://localhost:4000).
3. Acessar frontend (http://localhost:5174), registrar usuário, criar projeto, criar sprint, selecionar sprint e criar tasks vinculadas.

Checklist do PR:

- [ ] Revisão de código backend (endpoints, validações, migrações)
- [ ] Revisão de código frontend (UX de seleção/edição)
- [ ] Testes manuais: criar projeto, sprint, criar/editar/deletar task
- [ ] Adicionar testes automatizados (próximos passos)
