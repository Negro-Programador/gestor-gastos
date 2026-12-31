# Control de gastos: arquitectura y organización

| | |
|---|---|
| **Autor** | Alejandro Santos (trabajo individual) |
| **Número de ficha** | 55571 |
| **Programa académico** | Ingeniería de Sistemas |
| **Asignatura** | Ingeniería Web |
| **Docente** | Pedro Daniel Ospina Arias |
| **Institución** | Corporación Unificada Nacional de Educación Superior (CUN) |

## 1. Caso de negocio

Muchas personas no saben en qué se les va el dinero hasta que se les acaba. Control de gastos es una aplicación web donde cada usuario registra sus ingresos y gastos, los organiza por categorías, fija un límite mensual por categoría y ve su situación en un resumen con gráficas.

**Alcance:** cuentas de usuario, categorías, movimientos, presupuestos mensuales, alertas y gráficas en pesos colombianos.

**Fuera de alcance:** conexión con bancos, varias monedas, recuperación de contraseña y aplicación móvil nativa.

## 2. Requisitos funcionales

| ID | Requisito |
|---|---|
| RF-01 | Registrarse con nombre, correo y contraseña |
| RF-02 | Iniciar y cerrar sesión |
| RF-03 | Crear, consultar, renombrar y eliminar categorías |
| RF-04 | Crear, consultar, editar y eliminar movimientos (ingreso o gasto) |
| RF-05 | Filtrar movimientos por fecha, categoría y tipo, y buscarlos por texto |
| RF-06 | Ver ingresos, gastos y saldo del mes que se elija |
| RF-07 | Fijar, editar y eliminar un límite mensual por categoría |
| RF-08 | Avisar al llegar al 80 % de un presupuesto y al superarlo |
| RF-09 | Ver gráficas por categoría y de los últimos seis meses |

## 3. Requisitos no funcionales

| ID | Requisito | Cómo se cumple |
|---|---|---|
| RNF-01 | Contraseñas protegidas | Hash BCrypt |
| RNF-02 | Acceso autenticado | Token JWT con vigencia de 2 horas |
| RNF-03 | Aislamiento entre usuarios | Cada consulta filtra por el usuario del token |
| RNF-04 | Diseño responsivo | Probado a 375, 768 y 1366 px |
| RNF-05 | Errores comprensibles | Respuestas `ProblemDetail` y códigos HTTP |
| RNF-06 | API documentada | OpenAPI y Swagger UI en cada servicio |
| RNF-07 | Cifrado en tránsito en la nube | HTTPS en Firebase Hosting y Cloud Run |
| RNF-08 | Costo cero | Capa gratuita de Google Cloud |

## 4. Arquitectura

### 4.1 Contexto

```mermaid
flowchart LR
    U([Usuario]) -->|Registra y consulta sus gastos| S[Sistema Control de gastos]
```

### 4.2 Contenedores

```mermaid
flowchart LR
    U([Navegador]) -->|HTTPS| W[Firebase Hosting<br/>aplicación Angular]
    W -->|/api/auth| A[auth-service<br/>8081]
    W -->|/api/categorias<br/>/api/movimientos| M[movimientos-service<br/>8082]
    W -->|/api/presupuestos| P[presupuestos-service<br/>8083]
    P -->|REST con el token del usuario| M
    A --> DA[(esquema auth)]
    M --> DM[(esquema movimientos)]
    P --> DP[(esquema presupuestos)]
```

Los tres esquemas viven en una sola instancia de PostgreSQL. En la nube cada servicio tiene su propio usuario de base de datos. En local, el proxy de Angular hace el papel de Firebase Hosting.

### Despliegue en Google Cloud

```mermaid
flowchart TB
    U([Navegador]) -->|HTTPS| F[Firebase Hosting<br/>aplicación Angular]
    F -->|/api| R[Cloud Run<br/>auth, movimientos y presupuestos]
    R -->|red privada, puerto 5432| V[(Compute Engine e2-micro<br/>PostgreSQL, sin IP pública)]
    S[Secret Manager] -.->|claves| R
```

Aplicación publicada: <https://project-1898b2a9-22a1-44b1-953.web.app>

### 4.3 Componentes de un servicio

```mermaid
flowchart LR
    F[Filtro de seguridad JWT] --> C[Controlador REST] --> S[Servicio: reglas de negocio] --> R[Repositorio JPA] --> D[(PostgreSQL)]
```

### 4.4 Decisiones

- **Microservicios por dominio:** identidad, movimientos y presupuestos se construyen, prueban y despliegan por separado.
- **JWT compartido:** `auth-service` emite el token y los demás lo validan sin consultarlo en cada petición.
- **Dependencia controlada:** si `movimientos-service` no responde, `presupuestos-service` devuelve 503.
- **Contrapartida:** más piezas que mantener y una sola máquina para la base de datos, que es un único punto de fallo.

## 5. Modelo de datos

```mermaid
erDiagram
    USUARIOS ||--o{ CATEGORIAS : "tiene (lógica)"
    USUARIOS ||--o{ MOVIMIENTOS : "registra (lógica)"
    CATEGORIAS ||--o{ MOVIMIENTOS : "clasifica (llave foránea)"
    CATEGORIAS ||--o{ PRESUPUESTOS : "limita (lógica)"
    USUARIOS {
        bigint id PK
        varchar email UK
        varchar nombre
        varchar password_hash
    }
    CATEGORIAS {
        bigint id PK
        bigint usuario_id
        varchar nombre
    }
    MOVIMIENTOS {
        bigint id PK
        bigint usuario_id
        bigint categoria_id FK
        varchar tipo
        numeric monto
        date fecha
        varchar descripcion
    }
    PRESUPUESTOS {
        bigint id PK
        bigint usuario_id
        bigint categoria_id
        varchar mes
        numeric limite
    }
```

Las relaciones "lógicas" cruzan esquemas y no tienen llave foránea, para que cada servicio sea dueño de sus datos. Restricciones de unicidad: el correo; el nombre de categoría por usuario; y un presupuesto por usuario, categoría y mes. El script está en [`base-de-datos.sql`](base-de-datos.sql).

## 6. Tecnologías

| Capa | Tecnología | Por qué |
|---|---|---|
| Frontend | Angular 21 y Tailwind CSS 4 | Componentes, formularios con validación y diseño responsivo |
| Gráficas | Chart.js | Ligera y suficiente para barras |
| Backend | Java 17 y Spring Boot 4 | Seguridad, validación y acceso a datos integrados |
| Base de datos | PostgreSQL | Datos relacionales, restricciones y tipo exacto para dinero |
| Pruebas | JUnit, Mockito, Vitest y Postman | Cubren reglas, API e interfaz |
| Despliegue | Cloud Run, Compute Engine y Firebase Hosting | Capa gratuita y servicios independientes |

## 7. Matriz de roles

Proyecto individual: una sola persona asume todos los roles.

| Rol | Responsable | Entregables | Evidencia |
|---|---|---|---|
| Líder de proyecto | Alejandro Santos | Alcance y organización | Este documento |
| Arquitecto de software | Alejandro Santos | Diagramas, modelo de datos y tecnologías | Secciones 4 a 6 |
| Desarrollador frontend | Alejandro Santos | Aplicación Angular | `frontend/` |
| Desarrollador backend | Alejandro Santos | Tres servicios REST y base de datos | `services/` |
| Ingeniero cloud | Alejandro Santos | Despliegue y análisis de costos | `despliegue/` |
| Analista de calidad | Alejandro Santos | Pruebas y matriz de casos | [`matriz-pruebas.md`](matriz-pruebas.md) |
| Documentación y video | Alejandro Santos | Informe final y video | _pendiente_ |

### Evidencia de commits

Repositorio: <https://github.com/Negro-Programador/gestor-gastos>

| Commit | Autor | Fecha | Contenido |
|---|---|---|---|
| [`4155a7b`](https://github.com/Negro-Programador/gestor-gastos/commit/4155a7b) | Alejandro Santos | 30/12/2026 | Aplicación: frontend, tres microservicios, pruebas, despliegue y documentación |
| [`35d3317`](https://github.com/Negro-Programador/gestor-gastos/commit/35d3317) | Alejandro Santos | 30/12/2026 | `.gitignore` en la raíz |
| [`ca802f7`](https://github.com/Negro-Programador/gestor-gastos/commit/ca802f7) | Alejandro Santos | 31/12/2026 | Despliegue en Google Cloud: documentos y evidencias |
| [`07be1d0`](https://github.com/Negro-Programador/gestor-gastos/commit/07be1d0) | Alejandro Santos | 31/12/2026 | Rediseño del frontend para computador y celular |

El historial completo está en la [página de commits](https://github.com/Negro-Programador/gestor-gastos/commits/main).
