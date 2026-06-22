# Frontend — Note AI

Interface web do Note AI: gestão de workspaces, painel de fontes, timeline, visualização de artefatos e geração com IA.

## Pré-requisitos

- Node.js 22+
- [pnpm](https://pnpm.io/) (via `corepack enable`)

## Configuração

```bash
cd frontend
pnpm install
```

Não é necessário `.env` para desenvolvimento — o Vite faz proxy de `/api` para o backend em `http://localhost:8000`.

## Executar em desenvolvimento

Com o backend rodando na porta 8000:

```bash
pnpm dev
```

Aplicação em http://localhost:5173

## Scripts

| Comando | Descrição |
|---------|-----------|
| `pnpm dev` | Servidor de desenvolvimento com HMR |
| `pnpm build` | Type-check + build de produção |
| `pnpm preview` | Preview do build local |
| `pnpm lint` | ESLint |

## Stack

- **React 19** com React Compiler
- **TanStack Router** — roteamento file-based (`src/routes/`)
- **TanStack Query** — cache e mutações de API
- **Tailwind CSS 4** + **shadcn/ui**
- **i18next** — pt-BR e en
- **React Flow** — mapas mentais
- **react-markdown** — resumos e simplificações

## Estrutura

```
src/
├── routes/              # Páginas (TanStack Router)
├── components/
│   ├── ui/              # shadcn
│   ├── workspaces/      # Painéis do workspace
│   ├── artifacts/       # Viewers por tipo
│   └── layout/          # Header, tema
├── contexts/            # Providers (artefatos, documentos, tempo relativo)
├── hooks/               # Queries e lógica reutilizável
├── lib/api/             # Cliente axios (/api)
└── i18n/                # Traduções
```

## Produção (Docker)

O build é servido pelo nginx com proxy de `/api` para o backend:

```bash
# Na raiz do monorepo
docker compose up -d --build frontend
```

Ver [README raiz](../README.md) para a stack completa.

## Convenções

- Chamadas HTTP usam `baseURL: '/api'` — em dev o Vite repassa; em produção o nginx repassa.
- WebSocket: `/api/workspaces/{id}/ws`
- Rotas inexistentes exibem a página 404 (`notFoundComponent` na rota raiz).
