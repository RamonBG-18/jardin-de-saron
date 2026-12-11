#!/bin/sh
set -e
# Aplica las migraciones pendientes antes de arrancar.
alembic upgrade head
exec "$@"
