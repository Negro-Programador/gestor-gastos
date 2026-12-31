#!/bin/bash
# Se ejecuta dentro de la VM. 1-infraestructura.ps1 reemplaza el marcador del SQL.
set -euo pipefail

if ! command -v psql >/dev/null; then
  apt-get update
  DEBIAN_FRONTEND=noninteractive apt-get install -y postgresql
fi

conf=$(echo /etc/postgresql/*/main)
sed -i "s/^#\?listen_addresses.*/listen_addresses = '*'/" "$conf/postgresql.conf"
regla="host control_gastos all 10.128.0.0/20 scram-sha-256"
grep -qF "$regla" "$conf/pg_hba.conf" || echo "$regla" >> "$conf/pg_hba.conf"
systemctl restart postgresql

cd /tmp
sudo -u postgres psql -tc "SELECT 1 FROM pg_database WHERE datname='control_gastos'" | grep -q 1 ||
  sudo -u postgres createdb control_gastos

sudo -u postgres psql -v ON_ERROR_STOP=1 -d control_gastos <<'SQL'
__SQL__
SQL