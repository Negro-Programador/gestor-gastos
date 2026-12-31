#!/bin/bash
# Se ejecuta en la VM (Ubuntu). Uso: bash instalar.sh <dominio>
# Se puede repetir para publicar cambios: conserva las claves y los datos.
set -euo pipefail
sitio="${1:?Falta el dominio}"
cd "$(dirname "$0")"

if ! command -v docker >/dev/null; then
  sudo apt-get update
  sudo DEBIAN_FRONTEND=noninteractive apt-get install -y docker.io docker-compose-v2 docker-buildx
fi

# Las imágenes Ubuntu de Oracle traen el firewall cerrado salvo SSH.
for puerto in 80 443; do
  sudo iptables -C INPUT -p tcp --dport "$puerto" -j ACCEPT 2>/dev/null ||
    sudo iptables -I INPUT -p tcp --dport "$puerto" -j ACCEPT
done
if command -v netfilter-persistent >/dev/null; then sudo netfilter-persistent save; fi

if [ ! -f .env ]; then
  umask 077
  for nombre in POSTGRES_PASSWORD AUTH_DB_PASSWORD MOVIMIENTOS_DB_PASSWORD PRESUPUESTOS_DB_PASSWORD JWT_SECRET; do
    echo "$nombre=$(openssl rand -hex 32)"
  done > .env
fi
sed -i '/^SITIO=/d' .env
echo "SITIO=$sitio" >> .env
chmod +x crear-esquemas.sh

# Una imagen a la vez para no agotar la memoria al compilar.
for servicio in auth movimientos presupuestos web; do
  sudo docker compose build "$servicio"
done
sudo docker compose up -d
sudo docker compose ps
