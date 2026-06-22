#!/bin/sh
set -e

echo "Aguardando banco de dados..."
until python -c "
import sys
from sqlalchemy import create_engine, text
from src.core.config.settings import settings

try:
    with create_engine(settings.database.url).connect() as conn:
        conn.execute(text('SELECT 1'))
except Exception as exc:
    print(f'Falha ao conectar ao banco: {exc}', file=sys.stderr)
    sys.exit(1)
"; do
  sleep 2
done

echo "Executando migrações..."
alembic upgrade head

echo "Iniciando aplicação..."
exec "$@"
