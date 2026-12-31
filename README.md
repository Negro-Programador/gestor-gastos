# Control de gastos

Actividad de Conocimiento Aplicado (ACA), Ingeniería Web.

Angular 21 y tres microservicios en Spring Boot (Java 17) con PostgreSQL.

| Carpeta | Contenido |
|---|---|
| `frontend/` | Aplicación Angular |
| `services/` | `auth-service` (8081), `movimientos-service` (8082), `presupuestos-service` (8083) |
| `despliegue/` | Scripts para Google Cloud |
| `docs/` | Guía de despliegue, colección de Postman y datos de prueba |

## Ejecutar en local

Requiere Java 17, Node.js y PostgreSQL con la base `control_gastos` y los esquemas `auth`, `movimientos` y `presupuestos`:

```sql
CREATE SCHEMA auth; CREATE SCHEMA movimientos; CREATE SCHEMA presupuestos;
```

1. Backend (pide la clave de `postgres`): `.\iniciar-backend.ps1`
2. Frontend, desde `frontend/`: `npm install` y luego `npm start`
3. Abrir <http://localhost:4200>

## Pruebas

- Backend, en cada carpeta de `services/`: `.\mvnw.cmd test`
- Frontend, en `frontend/`: `npm test`
- API: importar `docs/postman/control-gastos.postman_collection.json` en Postman y ejecutar la colección completa.

Swagger: `/swagger-ui.html` en el puerto de cada servicio.