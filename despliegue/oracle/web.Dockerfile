FROM node:24-alpine AS build
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npx ng build

FROM caddy:2-alpine
COPY despliegue/oracle/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist/control-gastos-web/browser /srv
