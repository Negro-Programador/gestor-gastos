#!/bin/bash
# Se ejecuta una sola vez, al crear la base: un usuario y un esquema por microservicio.
set -euo pipefail

for servicio in auth movimientos presupuestos; do
  variable="${servicio^^}_DB_PASSWORD"
  psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" \
    -c "CREATE ROLE ${servicio}_app LOGIN PASSWORD '${!variable}';" \
    -c "CREATE SCHEMA ${servicio} AUTHORIZATION ${servicio}_app;"
done
