# Backend — Note AI

API REST em FastAPI para workspaces, documentos, geração de artefatos com IA e eventos em tempo real (WebSocket).

## Pré-requisitos

- Python 3.12+
- [uv](https://docs.astral.sh/uv/)
- PostgreSQL 16+

## Configuração

```bash
cd backend
cp .env.example .env
# Edite .env com DATABASE__URL, STORAGE__PATH e credenciais de IA
```

Crie o banco (exemplo):

```sql
CREATE DATABASE study_ai;
```

Instale dependências:

```bash
uv sync
uv sync --group dev   # inclui ruff
```

## Migrações

```bash
uv run alembic upgrade head
```

Nova migração (após alterar modelos):

```bash
uv run alembic revision --autogenerate -m "descricao"
```

## Executar em desenvolvimento

```bash
uv run uvicorn src.main:app --reload
```

- API: http://localhost:8000
- Swagger: http://localhost:8000/docs

## Lint e formatação

```bash
uv run ruff format .
uv run ruff check .
uv run ruff check . --fix
```

Configuração em `pyproject.toml` (`[tool.ruff]`).

## Docker

A imagem é construída a partir da raiz do monorepo:

```bash
docker compose up -d --build backend
```

O entrypoint aguarda o banco, executa `alembic upgrade head` e inicia o uvicorn.

## Estrutura

```
src/
├── api/                 # Router principal
├── core/                # Config, DB, IA, storage, exceções, realtime
└── domains/
    ├── workspace/       # CRUD de workspaces e rotas HTTP/WS
    ├── workspace_document/
    ├── document/        # Upload, parsing, download
    ├── generation/      # Orquestração de geração com LLM
    ├── artifact/        # Tipos e conteúdo dos artefatos
    └── workspace_event/ # Timeline de eventos
migrations/              # Alembic
```

## Endpoints principais

Prefixo base: `/workspaces`

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/workspaces` | Listar workspaces |
| POST | `/workspaces` | Criar workspace |
| GET | `/workspaces/{id}` | Detalhes (documentos, eventos, gerações) |
| POST | `/workspaces/{id}/documents` | Anexar arquivo |
| POST | `/workspaces/{id}/documents/from-url` | Anexar por URL |
| GET | `/workspaces/{id}/documents/{doc_id}/download` | Download |
| DELETE | `/workspaces/{id}/documents/{doc_id}` | Remover do workspace |
| POST | `/workspaces/{id}/generations` | Gerar artefatos |
| WS | `/workspaces/{id}/ws` | Atualizações em tempo real |

## Variáveis de ambiente

Usam o delimitador `__` (ex.: `DATABASE__URL` → `settings.database.url`).

| Variável | Obrigatória | Descrição |
|----------|-------------|-----------|
| `DATABASE__URL` | Sim | URL SQLAlchemy/psycopg |
| `STORAGE__PATH` | Sim | Pasta de armazenamento de arquivos |
| `AI__PROVIDER` | Sim | `gemini` ou `openai` |
| `AI__MODEL` | Sim | Nome do modelo |
| `AI__API_KEY` | Sim | Chave da API |

## Tipos de artefato

`SUMMARY`, `SIMPLIFICATION`, `FLASH_CARD`, `QUIZ`, `MIND_MAP`
