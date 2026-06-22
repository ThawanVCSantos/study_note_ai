# Note AI

Plataforma para organizar materiais de estudo em **workspaces**, anexar documentos (PDF, DOCX, ODT, HTML, texto) e gerar artefatos com IA — resumos, simplificações, flashcards, quizzes e mapas mentais.

## Stack

| Camada    | Tecnologias |
|-----------|-------------|
| Frontend  | React 19, TypeScript, Vite, TanStack Router/Query, Tailwind CSS, shadcn/ui |
| Backend   | Python 3.12, FastAPI, SQLAlchemy, Alembic, PostgreSQL |
| IA        | Gemini ou OpenAI (configurável) |
| Deploy    | Docker Compose (nginx + backend + PostgreSQL) |

## Estrutura do repositório

```
note-ai/
├── backend/          # API FastAPI
├── frontend/         # SPA React
├── docker-compose.yml
└── .env.docker.example
```

Documentação detalhada de cada parte:

- [Backend](./backend/README.md)
- [Frontend](./frontend/README.md)

## Deploy com Docker (recomendado)

Pré-requisitos: Docker e Docker Compose.

```bash
cp .env.docker.example .env
# Edite .env: senha do Postgres e AI__API_KEY

docker compose up -d --build
```

Aplicação em **http://localhost:8080** (porta configurável via `HTTP_PORT`).

### Atualizar após mudanças no código

```bash
docker compose up -d --build
```

Para rebuild completo das imagens:

```bash
docker compose build --no-cache
docker compose up -d
```

> **Atenção:** `docker compose down -v` apaga os volumes (banco de dados e arquivos enviados).

### Comandos úteis

```bash
docker compose ps
docker compose logs -f backend
docker compose logs -f frontend
docker compose down          # para os containers, mantém volumes
```

## Desenvolvimento local

Para trabalhar com hot reload, suba backend e frontend separadamente. É necessário um PostgreSQL acessível.

1. **Backend** — ver [backend/README.md](./backend/README.md)
2. **Frontend** — ver [frontend/README.md](./frontend/README.md)

O frontend em dev faz proxy de `/api` para `http://localhost:8000`.

## Variáveis de ambiente

| Arquivo | Uso |
|---------|-----|
| `.env` (raiz) | Docker Compose |
| `backend/.env` | Desenvolvimento local do backend |

Variáveis principais:

| Variável | Descrição |
|----------|-----------|
| `DATABASE__URL` | Conexão PostgreSQL (`postgresql+psycopg://...`) |
| `STORAGE__PATH` | Diretório para arquivos enviados |
| `AI__PROVIDER` | `gemini` ou `openai` |
| `AI__MODEL` | Modelo do provedor |
| `AI__API_KEY` | Chave da API de IA |

Consulte `.env.docker.example` e `backend/.env.example` para exemplos completos.
