# Backlog Prioritário — Nottion

Resumo curto: backlog priorizado para lançar um MVP utilizável em 4–6 semanas com foco em gestão de tarefas/sprints, tabelas de dados e onboarding simples.

## Como interpretar
- Prioridade: High / Medium / Low
- Estimativa: Story points (S) e estimativa de esforço em dias (D)
- Critério de aceitação: breve definição do que significa "done"

---

## MVP (High)

- **Autenticação robusta** — Priority: High — Est.: 3S / 2D
  - Acceptance: Registro/login funcionando, JWT, proteção de rotas, `/api/me` válido.

- **CRUD de Tasks (tabela)** — Priority: High — Est.: 5S / 4D
  - Acceptance: Criar, listar, editar, excluir tasks com campos: title, description, assignee, status, priority, projectId, sprintId, metadata.

- **Projects & Sprints** — Priority: High — Est.: 3S / 2D
  - Acceptance: CRUD para projetos e sprints; associar tasks a sprint/project; filtros por project/sprint.

- **UI: Tabela principal e filtros** — Priority: High — Est.: 5S / 4D
  - Acceptance: Tabela com colunas editáveis, cabeçalho mostrando filtros ativos, busca simples por título, seleção de sprint/project.

- **Persistência e Migrations (Postgres)** — Priority: High — Est.: 3S / 2D
  - Acceptance: Ambiente configurado para Postgres (Heroku/Supabase), migrations aplicadas e variáveis de ambiente documentadas.

- **Deploy básico (staging)** — Priority: High — Est.: 3S / 2D
  - Acceptance: Backend e frontend deployados em ambiente acessível (ex.: Vercel + Railway/Supabase) com CI básico.

---

## V2 (Medium)

- **Onboarding e templates de página (Notion-like)** — Priority: Medium — Est.: 5S / 5D
  - Acceptance: Templates reutilizáveis para projetos, sprints e boards; modelo de importação/exportação CSV.

- **Permissões e teams** — Priority: Medium — Est.: 5S / 4D
  - Acceptance: Roles (admin/editor/viewer), multiplicidade de equipes, convite por e-mail.

- **Pesquisa avançada e saved views** — Priority: Medium — Est.: 3S / 3D
  - Acceptance: Filtro avançado (status, assignee, tags), salvar views e compartilhar link.

- **Notificações e integrações básicas** — Priority: Medium — Est.: 4S / 3D
  - Acceptance: Webhooks + integração Slack/Email para updates de tasks.

---

## Nice-to-have (Low)

- **Colaboração em tempo real (OT/CRDT)** — Priority: Low — Est.: 8S / 10D
  - Acceptance: Edição simultânea de páginas/rows com baixa latência.

- **Arquivo/Storage e anexos** — Priority: Low — Est.: 3S / 3D
  - Acceptance: Upload e preview de arquivos usando S3/Storage provider.

- **Automations / Rule Engine** — Priority: Low — Est.: 5S / 5D
  - Acceptance: Regras baseadas em triggers (ex.: mover task quando status muda).

- **Mobile responsive + PWA** — Priority: Low — Est.: 3S / 3D
  - Acceptance: Layout adaptado para mobile + instalação PWA básica.

---

## Riscos & Observações
- Licença AppFlowy = AGPLv3: usar/embutir código AGPL impõe copyleft forte para alterações — favor revisar antes de incorporar.
- JSON em SQLite: use Postgres em produção para campos JSON/relacionais.

## Próximos passos imediatos (curto prazo)
1. Provisionar Postgres (Supabase) e passar variáveis de ambiente para backend — Est.: 1D
2. Deploy staging (Vercel + Railway/Supabase) e configurar CI básico — Est.: 2D
3. Implementar tabela editável e filtros no frontend (MVP) — Est.: 4D

---

Se quiser, eu já começo implementando o item top-1 (Provisionar Postgres e mover migrations). Quer que eu faça isso agora?
